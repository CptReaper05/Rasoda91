'use client';

import { useEffect, useRef } from 'react';

interface SoundAlertProps {
  shouldPlay: boolean;
  onDismiss?: () => void;
}

export default function SoundAlert({ shouldPlay, onDismiss }: SoundAlertProps) {
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const hasPlayed = useRef(false);

  useEffect(() => {
    if (shouldPlay && !hasPlayed.current) {
      // Play browser notification sound
      if (audioRef.current) {
        audioRef.current.play().catch(err => {
          console.log('Audio playback failed:', err);
        });
      }
      
      // Show browser notification if permitted
      if ('Notification' in window && Notification.permission === 'granted') {
        new Notification('Order Alert!', {
          body: 'You have overdue orders that need attention',
          icon: '/icon.png',
          tag: 'order-alert',
        });
      }
      
      hasPlayed.current = true;
      
      // Reset after 30 seconds to allow replaying
      setTimeout(() => {
        hasPlayed.current = false;
      }, 30000);
    }
  }, [shouldPlay]);

  // Request notification permission on mount
  useEffect(() => {
    if ('Notification' in window && Notification.permission === 'default') {
      Notification.requestPermission();
    }
  }, []);

  return (
    <>
      {/* Audio element for alert sound */}
      <audio
        ref={audioRef}
        src="data:audio/wav;base64,UklGRnoGAABXQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YQoGAACBhYqFbF1fdJivrJBhNjVgodDbq2EcBj+a2/LDciUFLIHO8tiJNwgZaLvt559NEAxQp+PwtmMcBjiR1/LMeSwFJHfH8N2QQAoUXrTp66hVFApGn+DyvmwhBSuBzvLZiTYIGWi78OScTgwLUKr7V..."
        preload="auto"
      />
      
      {shouldPlay && onDismiss && (
        <div className="fixed bottom-4 right-4 z-50 bg-red-600 text-white px-6 py-4 rounded-lg shadow-2xl animate-bounce">
          <div className="flex items-center gap-3">
            <span className="text-2xl">⚠️</span>
            <div>
              <p className="font-bold">Overdue Orders!</p>
              <p className="text-sm">Please check pending orders</p>
            </div>
            <button
              onClick={onDismiss}
              className="ml-4 text-white hover:text-gray-200"
            >
              ✕
            </button>
          </div>
        </div>
      )}
    </>
  );
}
