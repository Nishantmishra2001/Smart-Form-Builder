import React, { useState } from 'react';
import { useDrag } from 'react-dnd';
import './App.css';

// Section definitions with layout metadata
const SECTIONS = [
  { name: 'Basic', fields: [
      { type: 'text',       label: 'Text Field' },
      { type: 'textarea',   label: 'Text Area' },
      { type: 'number',     label: 'Number' },
      { type: 'password',   label: 'Password' },
      { type: 'checkbox',   label: 'Checkbox' },
      { type: 'select',     label: 'Select' },
      { type: 'selectboxes',label: 'Select Boxes' },
      { type: 'radio',      label: 'Radio' },
      { type: 'button',     label: 'Button' }
  ]},

  { name: 'Advanced', fields: [
      { type: 'email',     label: 'Email' },
      { type: 'url',       label: 'URL' },
      { type: 'phone',     label: 'Phone Number' },
      { type: 'tags',      label: 'Tags' },
      { type: 'address',   label: 'Address' },
      { type: 'datetime',  label: 'Date / Time' },
      { type: 'day',       label: 'Day' },
      { type: 'time',      label: 'Time' },
      { type: 'currency',  label: '$ Currency' },
      { type: 'survey',    label: 'Survey' },
      { type: 'signature', label: 'Signature' }
  ]},

  { name: 'Layout', fields: [
      { type: 'htmlelement', label: 'HTML Element' },
      { type: 'content',     label: 'Content' },
      { type: 'columns',     label: 'Columns', defaultCols: 2 },
      { type: 'fieldset',    label: 'Field Set' },
      { type: 'panel',       label: 'Panel' },
      { type: 'table',       label: 'Table',   defaultRows: 2, defaultCols: 2 },
      { type: 'tabs',        label: 'Tabs' },
      { type: 'well',        label: 'Well' }
  ]},

  { name: 'Data', fields: [
      { type: 'hidden',    label: 'Hidden' },
      { type: 'container', label: 'Container' },
      { type: 'datamap',   label: 'Data Map' },
      { type: 'datagrid',  label: 'Data Grid' },
      { type: 'editgrid',  label: 'Edit Grid' }
  ]},

  { name: 'Premium', fields: [
      { type: 'file',   label: 'File' },
      { type: 'nested', label: 'Nested' },
      { type: 'form',   label: 'Form' },
      { type: 'custom', label: 'Custom' }
  ]}
];

export default function Palette({ onAdd }) {
  const [activeSection, setActiveSection] = useState(SECTIONS[0].name);
  const section = SECTIONS.find(s => s.name === activeSection);

  return (
    <div className="palette">
      <div className="palette-tabs">
        {SECTIONS.map(s => (
          <button
            key={s.name}
            className={s.name === activeSection ? 'active' : ''}
            onClick={() => setActiveSection(s.name)}
          >
            {s.name}
          </button>
        ))}
      </div>

      <div className="palette-items">
        {section.fields.map(field => (
          <PaletteItem key={field.type} field={field} onAdd={onAdd} />
        ))}
      </div>
    </div>
  );
}

function PaletteItem({ field, onAdd }) {
  const [, dragRef] = useDrag({ type: 'FIELD', item: field });

  const handleAdd = () => {
    if (field.type === 'columns') {
      const input = prompt('Enter number of columns:', String(field.defaultCols || 2));
      const cols = parseInt(input, 10);
      if (!isNaN(cols) && cols > 0) onAdd({ ...field, defaultCols: cols });
    } else if (field.type === 'table') {
      const r = prompt('Enter number of rows:', String(field.defaultRows || 2));
      const rows = parseInt(r, 10);
      const c = prompt('Enter number of columns:', String(field.defaultCols || 2));
      const cols = parseInt(c, 10);
      if ([rows, cols].every(n => !isNaN(n) && n > 0)) onAdd({ ...field, defaultRows: rows, defaultCols: cols });
    } else {
      onAdd(field);
    }
  };

  return (
    <div
      ref={dragRef}
      className="palette-item"
      onClick={handleAdd}
    >
      {field.label}
    </div>
  );
}
