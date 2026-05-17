export default function FacilityCardSkeleton() {
  return (
    <div
      style={{
        background: '#FDFAF6',
        borderRadius: '16px',
        border: '1px solid #EDE6DA',
        overflow: 'hidden',
      }}
    >
      <div className="skeleton" style={{ height: '100px' }} />
      <div className="p-4 flex flex-col gap-3">
        <div className="flex items-start justify-between gap-3">
          <div className="flex flex-col gap-2 flex-1">
            <div className="skeleton" style={{ height: '18px', width: '65%' }} />
            <div className="skeleton" style={{ height: '13px', width: '80%' }} />
          </div>
          <div className="skeleton" style={{ height: '24px', width: '60px', borderRadius: '12px' }} />
        </div>
        <div className="skeleton" style={{ height: '13px', width: '100%' }} />
        <div className="skeleton" style={{ height: '13px', width: '75%' }} />
      </div>
    </div>
  );
}
