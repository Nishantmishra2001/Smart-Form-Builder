// src/App.js
import React, { useState } from 'react';
import { DndProvider } from 'react-dnd';
import { HTML5Backend } from 'react-dnd-html5-backend';
import Palette from './Palette';
import Canvas from './Canvas';
import SettingsPanel from './SettingsPanel';
import './App.css';

function App() {
  const [fields, setFields] = useState([]);
  const [selectedId, setSelectedId] = useState(null);

  // Add or drop a new component
  const handleAdd = (item, parentId = null, row = null, col = null) => {
  const id = Date.now().toString();
  let node;

  if (item.type === 'columns') {
    // Create a columns layout with N empty sub-canvases
    const cols = item.defaultCols || 2;
    node = {
      id,
      type: 'columns',
      label: item.label,
      cols,
      children: Array.from({ length: cols }, () => [])
    };
  }
  else if (item.type === 'table') {
    // Create a table layout: rows x cols grid of empty sub-canvases
    const rows = item.defaultRows || 2;
    const cols = item.defaultCols || 2;
    node = {
      id,
      type: 'table',
      label: item.label,
      rows,
      cols,
      children: Array.from({ length: rows }, () =>
        Array.from({ length: cols }, () => [])
      )
    };
  }
  else {
    // Flat field as before
    node = {
      id,
      type: item.type,
      label: item.label,
      required: false,
      placeholder: item.placeholderByDefault ? '' : undefined,
      options: item.optionsByDefault ? ['Option 1','Option 2'] : undefined
    };
  }

  setFields(list => {
    // If no parentId, drop at root
    if (!parentId) {
      return [...list, node];
    }
    // Otherwise, insert into the correct column/cell
    return insertIntoParent(list, parentId, row, col, node);
  });
};

// Helper: recursively finds the layout node by ID and injects newNode
function insertIntoParent(nodes, parentId, row, col, newNode) {
  return nodes.map(n => {
    if (n.id === parentId) {
      if (n.type === 'columns') {
        const cols = [...n.children];
        cols[col] = [...cols[col], newNode];
        return { ...n, children: cols };
      }
      if (n.type === 'table') {
        const grid = n.children.map(r => [...r]);
        grid[row][col] = [...grid[row][col], newNode];
        return { ...n, children: grid };
      }
    }
    if (n.children) {
      return {
        ...n,
        children: insertIntoParent(n.children, parentId, row, col, newNode)
      };
    }
    return n;
  });
}

  // Remove a field by id
  // In App.js, inside your App() component:

  // Replace your old deleteField with this:
    // Delete a node by id, recursing through any children arrays (1D or 2D)
    // Delete a node by id, recursing through any children arrays (1D or 2D)
  const deleteField = (id) => {
    setFields(old => removeById(old, id));
    if (selectedId === id) setSelectedId(null);
  };

  function removeById(nodes, targetId) {
    return nodes.reduce((acc, n) => {
      // 1) If this node matches, skip it entirely
      if (n.id === targetId) {
        return acc;
      }
      // 2) Otherwise clone it...
      const copy = { ...n };
      // 3) If it has a children property, dive in
      if (Array.isArray(copy.children)) {
        if (
          copy.children.length > 0 &&
          Array.isArray(copy.children[0])
        ) {
          // 2D: table
          copy.children = copy.children.map(row =>
            removeById(row, targetId)
          );
        } else {
          // 1D: columns or root‐level list
          copy.children = removeById(copy.children, targetId);
        }
      }
      acc.push(copy);
      return acc;
    }, []);
  }




  // Update a field's props by id
  // Replace your old updateField in src/App.js with this:

// Update a field's props by id (with special handling for columns & table)
function updateById(nodes, targetId, props) {
  return nodes.map(n => {
    // 1) If this is the node to update:
    if (n.id === targetId) {
      const updated = { ...n, ...props };

      // Handle Columns resizing on this node
      if (n.type === 'columns' && typeof props.cols === 'number') {
        const oldCols = n.cols;
        const newCols = props.cols;
        let ctrs = Array.isArray(n.containers) ? [...n.containers] : [];

        if (newCols > oldCols) {
          for (let i = oldCols; i < newCols; i++) {
            ctrs.push({ id: `${n.id}-col-${i}`, fields: [] });
          }
        } else if (newCols < oldCols) {
          ctrs = ctrs.slice(0, newCols);
        }
        updated.cols = newCols;
        updated.containers = ctrs;
      }

      // Handle Table resizing on this node
      if (n.type === 'table' && Array.isArray(n.containers)) {
        const oldR = n.rows, oldC = n.cols;
        const newR = props.rows != null ? props.rows : oldR;
        const newC = props.cols != null ? props.cols : oldC;
        let grid = n.containers.map(r => [...r]);

        // rows
        if (newR > oldR) {
          for (let r = oldR; r < newR; r++) {
            grid.push(
              Array.from({ length: newC }, (_, c) => ({
                id: `${n.id}-r${r}c${c}`,
                fields: []
              }))
            );
          }
        } else if (newR < oldR) {
          grid = grid.slice(0, newR);
        }

        // cols per row
        grid = grid.map((rowArr, r) => {
          const rowCopy = [...rowArr];
          if (newC > oldC) {
            for (let c = oldC; c < newC; c++) {
              rowCopy.push({ id: `${n.id}-r${r}c${c}`, fields: [] });
            }
          } else if (newC < oldC) {
            return rowCopy.slice(0, newC);
          }
          return rowCopy;
        });

        updated.rows = newR;
        updated.cols = newC;
        updated.containers = grid;
      }

      return updated;
    }

    // 2) Otherwise, if it has sub-containers, recurse into them
    if (Array.isArray(n.containers)) {
      if (n.type === 'columns') {
        return {
          ...n,
          containers: n.containers.map(ctr => ({
            ...ctr,
            fields: updateById(ctr.fields, targetId, props)
          }))
        };
      }
      if (n.type === 'table') {
        return {
          ...n,
          containers: n.containers.map(rowCtrs =>
            rowCtrs.map(ctr => ({
              ...ctr,
              fields: updateById(ctr.fields, targetId, props)
            }))
          )
        };
      }
    }

    // 3) Otherwise, leave it alone
    return n;
  });
}

const updateField = (id, props) => {
  setFields(list => updateById(list, id, props));
};

  // Reorder fields within canvas
  const moveField = (fromIndex, toIndex) => {
    setFields(f => {
      const copy = [...f];
      const [moved] = copy.splice(fromIndex, 1);
      copy.splice(toIndex, 0, moved);
      return copy;
    });
  };

  const selectedField = fields.find(f => f.id === selectedId);

  return (
    <DndProvider backend={HTML5Backend}>
      <div className="App">
        <h1>🛠️ Form Builder</h1>
        <div className="builder-container">
          <div className="palette">
            <Palette onAdd={handleAdd} />
          </div>
          <div className="canvas">
            <Canvas
              fields={fields}
              onDrop={handleAdd}
              onSelect={setSelectedId}
              onDelete={deleteField}
              onMove={moveField}
            />
          </div>
          <div className="settings">
            <SettingsPanel
              field={selectedField}
              onChange={props => updateField(selectedField.id, props)}
            />
          </div>
        </div>

        <div className="preview-container">
          <h2>Live Preview</h2>
          <div className="preview">
            <form>
              {fields.map(f => (
                <div key={f.id} className="preview-item">
                  <label>{f.label}{f.required ? '*' : ''}</label>
                  <div>{renderPreviewInput(f)}</div>
                </div>
              ))}
            </form>
          </div>
        </div>

        <div className="schema-container">
          <h2>Schema JSON</h2>
          <pre className="schema-json">{JSON.stringify(fields, null, 2)}</pre>
        </div>
      </div>
    </DndProvider>
  );
}

// Preview renderer for live preview section
function renderPreviewInput(f) {
  switch (f.type) {
    case 'text': case 'email': case 'url': case 'number': case 'password':
      return <input type={f.type} placeholder={f.placeholder} required={f.required} disabled />;
    case 'textarea':
      return <textarea placeholder={f.placeholder} required={f.required} disabled />;
    case 'select':
      return (
        <select disabled>
          {(f.options || []).map(o => <option key={o}>{o}</option>)}
        </select>
      );
    case 'checkbox':
      return <input type="checkbox" disabled />;
    case 'radio':
      return (f.options || []).map(o => (
        <label key={o} style={{ marginRight: '8px' }}>
          <input type="radio" disabled /> {o}
        </label>
      ));
    case 'selectboxes':
      return (f.options || []).map(o => (
        <label key={o} style={{ marginRight: '8px' }}>
          <input type="checkbox" disabled /> {o}
        </label>
      ));
    // Add other cases as needed
    default:
      return <input type="text" disabled />;
  }
}

export default App;
