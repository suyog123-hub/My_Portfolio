import { useEffect, useState } from 'react';

// Same .flash-msg styling/animation as the static site; messages are now
// dispatched by form handlers instead of Django's messages framework.
export function showFlash(text, success = true) {
  window.dispatchEvent(new CustomEvent('flash-message', { detail: { text, success } }));
}

let nextId = 1;

export default function FlashMessages() {
  const [messages, setMessages] = useState([]);

  useEffect(() => {
    function onFlash(e) {
      const { text, success } = e.detail || {};
      const id = nextId++;
      setMessages((prev) => [...prev, { id, text, success }]);
      setTimeout(() => {
        setMessages((prev) => prev.filter((m) => m.id !== id));
      }, 4500);
    }
    window.addEventListener('flash-message', onFlash);
    return () => window.removeEventListener('flash-message', onFlash);
  }, []);

  return (
    <>
      {messages.map((m) => (
        <div
          key={m.id}
          className="flash-msg"
          style={m.success ? undefined : { borderColor: '#ef4444' }}
        >
          <i className={`bi bi-${m.success ? 'check' : 'exclamation'}-circle me-2`} />
          {m.text}
        </div>
      ))}
    </>
  );
}
