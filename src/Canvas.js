// src/Canvas.js
import React, { useRef } from 'react';
import { useDrop, useDrag } from 'react-dnd';
import './App.css';

export const FIELD = 'FIELD';
export const CANVAS_FIELD = 'CANVAS_FIELD';

// ─────────────────────────────────────────────────────────────────────────────
// Canvas: root drop-zone + recursive renderer
// ─────────────────────────────────────────────────────────────────────────────
export default function Canvas({
  fields,
  parentId = null,
  row = null,
  col = null,
  onDrop,
  onSelect,
  onDelete,
  onMove
}) {
  // Ensure fields is always an array
  const safeFields = Array.isArray(fields) ? fields : [];
  const isTable = safeFields.length > 0 && Array.isArray(safeFields[0]);

  // Only the root-level Canvas handles drops here
  const isRoot = parentId === null;
  const [, dropRef] = useDrop({
    accept: FIELD,
    drop(item, monitor) {
      if (monitor.didDrop()) return;
      if (!monitor.isOver()) return;
      onDrop(item, parentId, row, col);
      return { handled: true };
    }
  });

  return (
    <div
      ref={isRoot ? dropRef : null}
      className="canvas-drop-zone"
      style={{ minHeight: 50 }}
    >
      {safeFields.length === 0 ? (
        <p className="canvas-placeholder">Drag fields here</p>
      ) : isTable ? (
        safeFields.map((rowArray, rIdx) => (
          <div key={rIdx} className="table-row" style={{ display: 'flex' }}>
            {Array.isArray(rowArray) &&
              rowArray.map((cell, cIdx) => (
                <CanvasNode
                  key={cell.id}
                  node={cell}
                  idx={cIdx}
                  parentId={parentId}
                  row={rIdx}
                  col={cIdx}
                  onDrop={onDrop}
                  onSelect={onSelect}
                  onDelete={onDelete}
                  onMove={onMove}
                >
                  <Canvas
                    fields={Array.isArray(cell.children) ? cell.children : []}
                    parentId={cell.id}
                    row={rIdx}
                    col={cIdx}
                    onDrop={onDrop}
                    onSelect={onSelect}
                    onDelete={onDelete}
                    onMove={onMove}
                  />
                </CanvasNode>
              ))}
          </div>
        ))
      ) : (
        safeFields.map((node, idx) => (
          <CanvasNode
            key={node.id}
            node={node}
            idx={idx}
            parentId={parentId}
            row={row}
            col={col}
            onDrop={onDrop}
            onSelect={onSelect}
            onDelete={onDelete}
            onMove={onMove}
          >
            <Canvas
              fields={Array.isArray(node.children) ? node.children : []}
              parentId={node.id}
              row={row}
              col={col}
              onDrop={onDrop}
              onSelect={onSelect}
              onDelete={onDelete}
              onMove={onMove}
            />
          </CanvasNode>
        ))
      )}
    </div>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// CanvasNode: routes to the correct layout or field component
// ─────────────────────────────────────────────────────────────────────────────
function CanvasNode({
  node,
  idx,
  parentId,
  row,
  col,
  onDrop,
  onSelect,
  onDelete,
  onMove,
  children
}) {
  switch (node.type) {
    case 'columns':
      return (
        <ColumnsLayout
          node={node}
          parentId={node.id}
          row={row}
          col={col}
          onDrop={onDrop}
          onSelect={onSelect}
          onDelete={onDelete}
          onMove={onMove}
        />
      );
    case 'table':
      return (
        <TableLayout
          node={node}
          parentId={node.id}
          onDrop={onDrop}
          onSelect={onSelect}
          onDelete={onDelete}
          onMove={onMove}
        />
      );
    default:
      return (
        <FieldCard
          field={node}
          idx={idx}
          parentId={parentId}
          row={row}
          col={col}
          onSelect={onSelect}
          onDelete={onDelete}
          onMove={onMove}
        />
      );
  }
}

// ─────────────────────────────────────────────────────────────────────────────
// ColumnsLayout: wraps multiple Column components
// ─────────────────────────────────────────────────────────────────────────────
function ColumnsLayout({ node, parentId, row, col, onDrop, onSelect, onDelete, onMove }) {
  return (
    <div className="canvas-columns" style={{ display: 'flex', gap: 8 }}>
      {node.children.map((colChildren, colIdx) => (
        <Column
          key={colIdx}
          parentId={parentId}
          row={row}
          col={colIdx}
          childrenNodes={colChildren}
          onDrop={onDrop}
          onSelect={onSelect}
          onDelete={onDelete}
          onMove={onMove}
        />
      ))}
    </div>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// Column: each column is a drop target for new fields
// ─────────────────────────────────────────────────────────────────────────────
function Column({ parentId, row, col, childrenNodes = [], onDrop, onSelect, onDelete, onMove }) {
  const [, dropRef] = useDrop({
    accept: FIELD,
    drop(item, monitor) {
      if (monitor.didDrop()) return;
      if (!monitor.isOver()) return;
      onDrop(item, parentId, row, col);
      return { handled: true };
    }
  });

  return (
    <div
      ref={dropRef}
      className="canvas-column"
      style={{ flex: 1, minWidth: 0, border: '1px dashed #ccc', padding: 8 }}
    >
      <Canvas
        fields={childrenNodes}
        parentId={parentId}
        row={row}
        col={col}
        onDrop={onDrop}
        onSelect={onSelect}
        onDelete={onDelete}
        onMove={onMove}
      />
    </div>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// TableLayout: renders a table of cells
// ─────────────────────────────────────────────────────────────────────────────
function TableLayout({ node, parentId, onDrop, onSelect, onDelete, onMove }) {
  return (
    <table className="canvas-table" style={{ borderCollapse: 'collapse', width: '100%' }}>
      <tbody>
        {node.children.map((rowChildren, rowIdx) => (
          <tr key={rowIdx}>
            {rowChildren.map((cellChildren, colIdx) => (
              <TableCell
                key={colIdx}
                parentId={parentId}
                row={rowIdx}
                col={colIdx}
                childrenNodes={cellChildren}
                onDrop={onDrop}
                onSelect={onSelect}
                onDelete={onDelete}
                onMove={onMove}
              />
            ))}
          </tr>
        ))}
      </tbody>
    </table>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// TableCell: each cell is its own drop target
// ─────────────────────────────────────────────────────────────────────────────
function TableCell({ parentId, row, col, childrenNodes = [], onDrop, onSelect, onDelete, onMove }) {
  const [, dropRef] = useDrop({
    accept: FIELD,
    drop(item, monitor) {
      if (monitor.didDrop()) return;
      if (!monitor.isOver()) return;
      onDrop(item, parentId, row, col);
      return { handled: true };
    }
  });

  return (
    <td
      ref={dropRef}
      className="canvas-cell"
      style={{ border: '1px solid #ccc', padding: 8 }}
    >
      <Canvas
        fields={childrenNodes}
        parentId={parentId}
        row={row}
        col={col}
        onDrop={onDrop}
        onSelect={onSelect}
        onDelete={onDelete}
        onMove={onMove}
      />
    </td>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// FieldCard: draggable & reorderable leaf component
// ─────────────────────────────────────────────────────────────────────────────
function FieldCard({ field, idx, parentId, row, col, onSelect, onDelete, onMove }) {
  const ref = useRef(null);
  const [{ isDragging }, drag] = useDrag({
    type: CANVAS_FIELD,
    item: { id: field.id, index: idx, parentId, row, col },
    collect: m => ({ isDragging: m.isDragging() })
  });
  const [, drop] = useDrop({
    accept: CANVAS_FIELD,
    hover(item, monitor) {
      if (!monitor.isOver({ shallow: true }) || !ref.current) return;
      const dragIdx = item.index;
      const hoverIdx = idx;
      if (dragIdx === hoverIdx) return;
      const { top, bottom } = ref.current.getBoundingClientRect();
      const hoverMid = (bottom - top) / 2;
      const clientY = monitor.getClientOffset().y - top;
      if (dragIdx < hoverIdx && clientY < hoverMid) return;
      if (dragIdx > hoverIdx && clientY > hoverMid) return;
      onMove(dragIdx, hoverIdx, item.parentId, item.row, item.col);
      item.index = hoverIdx;
    }
  });
  drag(drop(ref));

  return (
    <div
      ref={ref}
      className="canvas-field"
      style={{ opacity: isDragging ? 0.5 : 1 }}
      onClick={() => onSelect(field.id)}
    >
      <button
        className="delete-btn"
        onClick={e => {
          e.stopPropagation();
          onDelete(field.id);
        }}
      >×</button>
      <label>{field.label}</label>
      <div className="canvas-input">{renderCanvasInput(field)}</div>
    </div>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// Helper: render a disabled preview of each field type
// ─────────────────────────────────────────────────────────────────────────────
function renderCanvasInput(f) {
  if (['text','email','url','number','password','phone','currency'].includes(f.type)) {
    return <input type={f.type} disabled className="input-field" />;
  }
  if (['textarea','address','signature'].includes(f.type)) {
    return <textarea disabled className="textarea-field" />;
  }
  if (['radio','checkbox','selectboxes'].includes(f.type)) {
    return f.options?.map((o, i) => (
      <div key={i}>
        <input type={f.type === 'checkbox' ? 'checkbox' : 'radio'} disabled /> {o}
      </div>
    ));
  }
  if (f.type === 'select') {
    return (
      <select disabled className="input-field">
        {f.options?.map((o, i) => <option key={i}>{o}</option>)}
      </select>
    );
  }
  if (['range','survey'].includes(f.type)) {
    return <input type="range" disabled className="input-field" />;
  }
  if (
    ['htmlelement','content','panel','well','fieldset','columns','tabs','table','container','datagrid','editgrid','datamap'].includes(f.type)
  ) {
    return <div className="placeholder-block">{f.label} Block</div>;
  }
  if (f.type === 'hidden') {
    return <input type="hidden" />;
  }
  if (['nested','form','custom','file'].includes(f.type)) {
    return <div className="placeholder-block">{f.label} Component</div>;
  }
  return null;
}
