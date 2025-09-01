import React, { useState } from 'react';
import { DndProvider, useDrag, useDrop } from 'react-dnd';
import { HTML5Backend } from 'react-dnd-html5-backend';
import SettingsPanel from './SettingsPanel';
import './Builder.css';

const ITEM = 'ITEM';
const PALETTE = [
  'row','column','panel','fieldset','tabs','table','well','htmlelement','content',
  'text','textarea','number','password','checkbox','select','selectboxes','radio','button',
  'email','url','phone','tags','address','datetime','day','time','currency','survey','signature'
];

function newNode(type) {
  return { id: Date.now().toString(), type, props: {}, children: [] };
}

export default function Builder() {
  const [tree, setTree] = useState(newNode('row'));
  const [selectedId, setSelectedId] = useState(null);

  function addNode(parentId, type) {
    const clone = JSON.parse(JSON.stringify(tree));
    function recurse(node) {
      if (node.id === parentId) node.children.push(newNode(type));
      else node.children.forEach(recurse);
    }
    recurse(clone);
    setTree(clone);
  }

  function updateProps(id, props) {
    const clone = JSON.parse(JSON.stringify(tree));
    function recurse(node) {
      if (node.id === id) node.props = { ...node.props, ...props };
      else node.children.forEach(recurse);
    }
    recurse(clone);
    setTree(clone);
  }

  function findNode(id) {
    let result = null;
    function recurse(node) { if (node.id === id) result = node; else node.children.forEach(recurse); }
    recurse(tree);
    return result;
  }

  return (
    <DndProvider backend={HTML5Backend}>
      <div className="builder-container">
        <Palette />
        <Canvas node={tree} addNode={addNode} onSelect={setSelectedId} />
        <SettingsPanel field={findNode(selectedId)} onChange={updateProps} />
      </div>
    </DndProvider>
  );
}

function Palette() {
  return (<div className="palette">{PALETTE.map(type => <PaletteItem key={type} type={type}/> )}</div>);
}

function PaletteItem({ type }) {
  const [, drag] = useDrag({ type: ITEM, item: { type } });
  return <div ref={drag} className="palette-item">{type}</div>;
}

function Canvas({ node, addNode, onSelect }) {
  const [, drop] = useDrop({ accept: ITEM, drop: item => addNode(node.id, item.type) });
  const style = getStyle(node);
  return (
    <div ref={drop} style={style} className="canvas-container" onClick={() => onSelect(node.id)}>
      {node.children.map(child => child.children.length > 0
        ? <Canvas key={child.id} node={child} addNode={addNode} onSelect={onSelect}/>
        : <FieldRenderer key={child.id} node={child} onSelect={onSelect}/>)}
    </div>
  );
}

function FieldRenderer({ node, onSelect }) {
  return <div className="canvas-field" onClick={() => onSelect(node.id)}>{node.type}</div>;
}

function getStyle(node) {
  switch (node.type) {
    case 'row': return { display: 'flex', gap: node.props.gap||10, padding: 10 };
    case 'column': return { flex: node.props.span||1, padding: 5 };
    case 'panel': return { border: '1px solid #ddd', padding: 10 };
    case 'fieldset': return { border: '1px dashed #aaa', padding: 8 };
    case 'tabs': return { display: 'flex', flexDirection: 'column', padding: 8 };
    case 'table': return { display: 'grid', gridTemplateColumns:`repeat(${node.props.columns||2},1fr)`,gap:10,padding:8 };
    case 'well': return { background: '#f5f5f5',padding:8,borderRadius:4 };
    default: return { position: 'relative',margin:4 };
  }
}
