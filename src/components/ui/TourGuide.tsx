import React, { useState, useEffect } from 'react';
import { Joyride, STATUS, type Step, type CallBackProps } from 'react-joyride';

export default function TourGuide() {
  const [run, setRun] = useState(false);

  useEffect(() => {
    const hasSeenTour = localStorage.getItem('hasSeenTour');
    if (!hasSeenTour) {
      // Start tour after a small delay to ensure page is loaded
      const timer = setTimeout(() => setRun(true), 1500);
      return () => clearTimeout(timer);
    }
  }, []);

  const handleJoyrideCallback = (data: CallBackProps) => {
    const { status } = data;
    if (status === STATUS.FINISHED || status === STATUS.SKIPPED) {
      localStorage.setItem('hasSeenTour', 'true');
      setRun(false);
    }
  };

  const steps: Step[] = [
    {
      target: 'body',
      content: (
        <div className="text-left font-sans">
          <h3 className="font-bold text-[#c9982a] text-lg mb-2">Karibu Khaki Media Suite!</h3>
          <p className="text-sm text-gray-700">Mfumo huu umeratibiwa kukusaidia kusimamia biashara zako kwa ufanisi wa hali ya juu. Twende tukauone!</p>
        </div>
      ),
      placement: 'center',
    },
    {
      target: '[data-tour="stat-cards"]',
      content: (
        <div className="text-left">
          <h3 className="font-bold text-[#c9982a] mb-1">Takwimu za Biashara</h3>
          <p className="text-xs text-gray-700">Hapa utaona muhtasari wa mauzo na miradi kulingana na idara yako (Studio, Timber, au Transport).</p>
        </div>
      ),
    },
    {
      target: '[data-tour="quick-actions"]',
      content: (
        <div className="text-left">
          <h3 className="font-bold text-[#c9982a] mb-1">Njia za Mkato</h3>
          <p className="text-xs text-gray-700">Tumia hapa kufungua fomu za haraka kama kuongeza ODA mpya au Mteja mpya kulingana na ruhusa yako.</p>
        </div>
      ),
    },
    {
      target: '[data-tour="recent-activity"]',
      content: (
        <div className="text-left">
          <h3 className="font-bold text-[#c9982a] mb-1">Mwenendo wa Kazi</h3>
          <p className="text-xs text-gray-700">Fuatilia kila kitu kinachotokea kwenye biashara yako kwa muda halisi.</p>
        </div>
      ),
    },
    {
      target: 'nav',
      content: (
        <div className="text-left">
          <h3 className="font-bold text-[#c9982a] mb-1">Menu Kuu</h3>
          <p className="text-xs text-gray-700">Tumia Sidebar kufikia idara nyingine, kutoa ripoti, au kubadili mipangilio (Settings).</p>
        </div>
      ),
      placement: 'right',
    },
    {
      target: '.sidebar-item.text-red-400',
      content: (
        <div className="text-left">
          <h3 className="font-bold text-[#c9982a] mb-1">Usalama</h3>
          <p className="text-xs text-gray-700">Ukimaliza kazi, hakikisha una-Sign Out kwa usalama wa data za kampuni.</p>
        </div>
      ),
      placement: 'right',
    },
  ];

  return (
    <Joyride
      steps={steps}
      run={run}
      continuous={true}
      showProgress={true}
      showSkipButton={true}
      callback={handleJoyrideCallback}
      styles={{
        options: {
          primaryColor: '#c9982a',
          zIndex: 1000,
          backgroundColor: '#fff',
          arrowColor: '#fff',
          textColor: '#333',
        },
        buttonNext: {
          borderRadius: '8px',
          fontSize: '12px',
          fontWeight: 'bold',
          padding: '8px 16px',
        },
        buttonBack: {
          fontSize: '12px',
          marginRight: '10px',
        },
        buttonSkip: {
          fontSize: '12px',
          color: '#65656b',
        },
        tooltipContainer: {
          borderRadius: '16px',
          overflow: 'hidden',
          boxShadow: '0 20px 40px rgba(0,0,0,0.3)',
        },
      }}
      locale={{
        next: 'Endelea',
        back: 'Rudi',
        last: 'Kamilisha',
        skip: 'Ruka Maelekezo',
      }}
    />
  );
}
