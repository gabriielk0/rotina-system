import { useRoutineState } from '../../hooks/useRoutineState';

interface ShopTabProps {
  routineState: ReturnType<typeof useRoutineState>;
  onOpenShopModal: () => void;
}

export default function ShopTab({ routineState, onOpenShopModal }: ShopTabProps) {
  const { state, toggleShop, delShop } = routineState;

  // Extract unique categories present in the current shopping list
  const categories = Array.from(new Set(state.shop.map((item) => item.cat)));

  return (
    <div className="sec on">
      {/* Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '10px' }}>
        <span style={{ fontSize: '14px', fontWeight: '500' }}>Lista de compras</span>
        <button className="btn" onClick={onOpenShopModal}>
          <i className="ti ti-plus"></i> item
        </button>
      </div>

      {/* Shopping List Grouped by Category */}
      <div id="shop-cats">
        {state.shop.length === 0 ? (
          <div style={{ fontSize: '12px', color: 'var(--muted)', padding: '8px 0', textAlign: 'center' }}>
            Lista vazia. Adicione itens!
          </div>
        ) : (
          categories.map((cat) => {
            const items = state.shop.filter((item) => item.cat === cat);
            return (
              <div key={cat}>
                {/* Category header */}
                <div className="lbl">
                  <i className="ti ti-tag"></i>
                  {cat}
                </div>
                {/* Category items */}
                {items.map((item) => (
                  <div key={item.id} className={`shoprow ${item.done ? 'done' : ''}`}>
                    <div
                      className={`shopchk ${item.done ? 'on' : ''}`}
                      onClick={() => toggleShop(item.id)}
                    >
                      {item.done && (
                        <i className="ti ti-check" style={{ fontSize: '12px', color: '#fff' }}></i>
                      )}
                    </div>
                    
                    <span className="stxt" style={{ flex: 1, fontSize: '13px' }}>
                      {item.name}
                    </span>
                    
                    {item.qty && (
                      <span style={{ fontSize: '11px', color: 'var(--muted)', marginRight: '8px' }}>
                        {item.qty}
                      </span>
                    )}
                    
                    <span
                      style={{ fontSize: '14px', color: 'var(--muted)', padding: '0 4px', cursor: 'pointer' }}
                      onClick={() => delShop(item.id)}
                    >
                      ✕
                    </span>
                  </div>
                ))}
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
