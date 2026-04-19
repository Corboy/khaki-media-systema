import React, { useState, useEffect, useCallback } from 'react';
import { Plus, Search, AlertTriangle, Loader2, X } from 'lucide-react';
import { PageHeader, Card } from '../../components/ui/Cards';
import { Badge, getStatusVariant } from '../../components/ui/Badge';
import { formatCurrency } from '../../utils';
import { getTimberProducts, createTimberProduct } from '../../services/timberService';
import type { TimberProduct, CreateTimberProduct } from '../../types';

export default function TimberInventory() {
  const [products, setProducts] = useState<TimberProduct[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  
  // New Product Form State
  const [newProduct, setNewProduct] = useState<CreateTimberProduct>({
    name: '',
    type_size: '',
    unit_price: 0,
    stock_quantity: 0,
    status: 'ACTIVE'
  });

  const fetchProducts = useCallback(async () => {
    setLoading(true);
    try {
      const data = await getTimberProducts();
      setProducts(data);
    } catch (err) {
      console.error('Error fetching products:', err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void fetchProducts();
     
  }, [fetchProducts]);

  const handleAddProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    try {
      const stock = typeof newProduct.stock_quantity === 'string' ? parseInt(newProduct.stock_quantity) : newProduct.stock_quantity;
      const price = typeof newProduct.unit_price === 'string' ? parseFloat(newProduct.unit_price) : newProduct.unit_price;

      await createTimberProduct({
        ...newProduct,
        stock_quantity: stock,
        unit_price: price,
        status: stock === 0 ? 'OUT_OF_STOCK' : (stock < 10 ? 'LOW_STOCK' : 'ACTIVE'),
      });

      setIsModalOpen(false);
      setNewProduct({ name: '', type_size: '', unit_price: 0, stock_quantity: 0, status: 'ACTIVE' });
      fetchProducts();
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to add product';
      console.error('Error adding product:', err);
      alert(message);
    } finally {
      setIsSubmitting(false);
    }
  };

  const filtered = products.filter((p) => 
    p.name.toLowerCase().includes(search.toLowerCase()) || 
    p.type_size?.toLowerCase().includes(search.toLowerCase())
  );

  const lowStockCount = products.filter(p => p.stock_quantity > 0 && p.stock_quantity < 10).length;
  const outOfStockCount = products.filter(p => p.stock_quantity === 0).length;

  return (
    <div className="space-y-6 max-w-[1400px] mx-auto">
      <PageHeader
        title="Timber Inventory"
        subtitle="Manage products and stock levels"
        action={
          <button onClick={() => setIsModalOpen(true)} className="btn-gold flex items-center gap-2">
            <Plus size={15} /> Add Product
          </button>
        }
      />

      {/* Alerts */}
      {(lowStockCount > 0 || outOfStockCount > 0) && (
        <div className="flex items-center gap-3 p-4 rounded-xl bg-amber-500/10 border border-amber-500/20">
          <AlertTriangle size={16} className="text-amber-400 flex-shrink-0" />
          <p className="text-sm text-amber-400">
            {lowStockCount > 0 && `${lowStockCount} item(s) are low on stock. `}
            {outOfStockCount > 0 && `${outOfStockCount} item(s) are out of stock.`}
          </p>
        </div>
      )}

      <div className="relative max-w-sm">
        <span className="absolute left-3 top-1/2 -translate-y-1/2 text-[#65656b] pointer-events-none">
          <Search size={15} />
        </span>
        <input
          type="text"
          placeholder="Search products..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="input-field pl-9"
        />
      </div>

      <Card>
        {loading ? (
          <div className="flex justify-center py-20 px-8">
            <Loader2 className="animate-spin text-[#c9982a]" size={30} />
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full table-premium">
              <thead>
                <tr>
                  <th className="text-left font-semibold text-[#8c8c91] text-xs uppercase tracking-wider py-4">Product Name</th>
                  <th className="text-left hidden sm:table-cell font-semibold text-[#8c8c91] text-xs uppercase tracking-wider py-4">Size/Type</th>
                  <th className="text-left font-semibold text-[#8c8c91] text-xs uppercase tracking-wider py-4">Unit Price</th>
                  <th className="text-left font-semibold text-[#8c8c91] text-xs uppercase tracking-wider py-4">Stock Qty</th>
                  <th className="text-left font-semibold text-[#8c8c91] text-xs uppercase tracking-wider py-4">Status</th>
                  <th className="text-left hidden md:table-cell font-semibold text-[#8c8c91] text-xs uppercase tracking-wider py-4">Actions</th>
                </tr>
              </thead>
              <tbody>
                {filtered.length > 0 ? filtered.map((p) => (
                  <tr key={p.id}>
                    <td className="font-medium text-white">{p.name}</td>
                    <td className="hidden sm:table-cell text-[#8c8c91]">{p.type_size}</td>
                    <td className="text-white font-semibold">{formatCurrency(p.unit_price)}</td>
                    <td>
                      <span className={p.stock_quantity < 10 ? 'text-amber-400 font-bold' : 'text-[#d1d1d6]'}>
                        {p.stock_quantity} units
                      </span>
                    </td>
                    <td>
                      <Badge variant={getStatusVariant(p.stock_quantity === 0 ? 'OUT_OF_STOCK' : (p.stock_quantity < 10 ? 'LOW_STOCK' : 'ACTIVE'))}>
                        {p.stock_quantity === 0 ? 'OUT OF STOCK' : (p.stock_quantity < 10 ? 'LOW STOCK' : 'ACTIVE')}
                      </Badge>
                    </td>
                    <td className="hidden md:table-cell">
                      <button className="text-xs text-[#c9982a] hover:underline">Adjust Stock</button>
                    </td>
                  </tr>
                )) : (
                  <tr>
                    <td colSpan={6} className="text-center py-20 text-[#65656b] italic">
                      No products found. Add your first inventory item to get started.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        )}
      </Card>

      {/* Add Product Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
          <div className="w-full max-w-lg premium-card p-6" onClick={(e) => e.stopPropagation()}>
             <div className="flex items-center justify-between mb-6">
              <h3 className="text-xl font-bold text-white">New Timber Product</h3>
              <button onClick={() => setIsModalOpen(false)} className="text-[#65656b] hover:text-white">
                <X size={20} />
              </button>
            </div>
            <form onSubmit={handleAddProduct} className="space-y-4">
              <div>
                <label className="block text-xs font-medium text-[#8c8c91] uppercase mb-2">Product Name</label>
                <input
                  type="text"
                  required
                  className="input-field"
                  placeholder="e.g. Pine Planks"
                  value={newProduct.name}
                  onChange={(e) => setNewProduct({ ...newProduct, name: e.target.value })}
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-[#8c8c91] uppercase mb-2">Size / Type</label>
                <input
                  type="text"
                  required
                  className="input-field"
                  placeholder="e.g. 2 x 4 x 12ft"
                  value={newProduct.type_size}
                  onChange={(e) => setNewProduct({ ...newProduct, type_size: e.target.value })}
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-medium text-[#8c8c91] uppercase mb-2">Unit Price (TSH)</label>
                  <input
                    type="number"
                    required
                    className="input-field"
                    placeholder="0"
                    value={newProduct.unit_price}
                    onChange={(e) => setNewProduct({ ...newProduct, unit_price: parseFloat(e.target.value) || 0 })}
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#8c8c91] uppercase mb-2">Initial Stock</label>
                  <input
                    type="number"
                    required
                    className="input-field"
                    placeholder="0"
                    value={newProduct.stock_quantity}
                    onChange={(e) => setNewProduct({ ...newProduct, stock_quantity: parseInt(e.target.value) || 0 })}
                  />
                </div>
              </div>
              <div className="flex gap-3 mt-8">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="btn-ghost flex-1 h-11"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="btn-gold flex-1 h-11 flex items-center justify-center gap-2"
                >
                  {isSubmitting ? <><Loader2 className="animate-spin" size={16} /> Saving...</> : 'Save Product'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

