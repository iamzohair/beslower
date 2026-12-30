export default function GlassCard({ as: Tag = 'div', tilt = false, className = '', children, ...props }) {
  const track = (event) => {
    const card = event.currentTarget;
    const rect = card.getBoundingClientRect();
    const x = event.clientX - rect.left;
    const y = event.clientY - rect.top;
    card.style.setProperty('--x', `${x}px`);
    card.style.setProperty('--y', `${y}px`);
    if (tilt && event.pointerType === 'mouse') {
      card.style.setProperty('--rx', `${(0.5 - y / rect.height) * 6}deg`);
      card.style.setProperty('--ry', `${(x / rect.width - 0.5) * 6}deg`);
    }
  };
  const level = (event) => {
    event.currentTarget.style.setProperty('--rx', '0deg');
    event.currentTarget.style.setProperty('--ry', '0deg');
  };
  return (
    <Tag className={`glass ${tilt ? 'tilt' : ''} ${className}`} onPointerMove={track} onPointerLeave={level} {...props}>
      {children}
    </Tag>
  );
}
