// Burbuja de chat: muestra el mensaje tal como llega, con la vista previa del link si la hay.

const URL_RE = /(https?:\/\/[^\s]+)/g;

function renderText(text) {
  return text.split(URL_RE).map((part, i) =>
    /^https?:\/\//.test(part) ? (
      <a key={i} href={part} target="_blank" rel="noreferrer noopener">
        {part}
      </a>
    ) : (
      <span key={i}>{part}</span>
    ),
  );
}

export function ChatBubble({ text, linkPreview, branded = false, time = '16:04' }) {
  return (
    <div className="chat">
      <div className="bubble">
        {linkPreview && (
          <div className="link-preview">
            <div className={`lp-img ${branded ? 'branded' : 'generic'}`}>{branded ? 'Silicon Access' : 'Silicon Access'}</div>
            <div className="lp-body">
              <div className="lp-title">{linkPreview.title}</div>
              <div className="lp-desc">{linkPreview.description}</div>
              <div className="lp-dom">{linkPreview.domain}</div>
            </div>
          </div>
        )}
        <div className="text">{renderText(text)}</div>
        <div className="time">{time} ✓✓</div>
      </div>
    </div>
  );
}
