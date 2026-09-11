import React, { useState, useRef, useCallback, useMemo } from 'react';
import { generateAllJava } from './javaGenerator.js';

let uidCounter = 1;
const uid = (prefix) => `${prefix}_${uidCounter++}`;

const VISIBILITIES = ['+', '-', '#', '~'];
const RELATION_KINDS = [
  { kind: 'inheritance', label: 'Inheritance', hint: 'extends' },
  { kind: 'realization', label: 'Realization', hint: 'implements' },
  { kind: 'composition', label: 'Composition', hint: 'owns (filled diamond)' },
  { kind: 'aggregation', label: 'Aggregation', hint: 'has-a (open diamond)' },
  { kind: 'association', label: 'Association', hint: 'uses-a' },
];

const STARTER_CLASSES = [
  {
    id: uid('cls'),
    name: 'Student',
    x: 80,
    y: 90,
    isAbstract: false,
    isInterface: false,
    attrs: [
      { id: uid('a'), visibility: '-', name: 'studId', type: 'int' },
      { id: uid('a'), visibility: '+', name: 'name', type: 'String' },
      { id: uid('a'), visibility: '#', name: 'age', type: 'int' },
    ],
    methods: [{ id: uid('m'), visibility: '+', name: 'learn', returnType: 'String', params: [] }],
  },
  {
    id: uid('cls'),
    name: 'Person',
    x: 420,
    y: 90,
    isAbstract: true,
    isInterface: false,
    attrs: [{ id: uid('a'), visibility: '#', name: 'name', type: 'String' }],
    methods: [{ id: uid('m'), visibility: '+', name: 'describe', returnType: 'String', params: [] }],
  },
];

function newClass(x, y) {
  return {
    id: uid('cls'),
    name: 'NewClass',
    x,
    y,
    isAbstract: false,
    isInterface: false,
    attrs: [],
    methods: [],
  };
}

function classHeight(cls) {
  const rows = Math.max(cls.attrs.length, 1) + Math.max(cls.methods.length, 1);
  return 64 + rows * 22 + 24;
}
const BOX_WIDTH = 220;

function anchorPoint(cls, side) {
  const h = classHeight(cls);
  const midY = cls.y + h / 2;
  if (side === 'left') return { x: cls.x, y: midY };
  return { x: cls.x + BOX_WIDTH, y: midY };
}

function relationPath(fromCls, toCls) {
  const fromRight = fromCls.x < toCls.x;
  const start = anchorPoint(fromCls, fromRight ? 'right' : 'left');
  const end = anchorPoint(toCls, fromRight ? 'left' : 'right');
  const midX = (start.x + end.x) / 2;
  return {
    d: `M ${start.x} ${start.y} C ${midX} ${start.y}, ${midX} ${end.y}, ${end.x} ${end.y}`,
    end,
    angle: Math.atan2(end.y - start.y, end.x - start.x) * (180 / Math.PI),
  };
}

function markerFor(kind) {
  switch (kind) {
    case 'inheritance':
      return 'url(#arrow-hollow)';
    case 'realization':
      return 'url(#arrow-hollow)';
    case 'composition':
      return 'url(#diamond-filled)';
    case 'aggregation':
      return 'url(#diamond-open)';
    default:
      return 'url(#arrow-open)';
  }
}

export default function App() {
  const [classes, setClasses] = useState(STARTER_CLASSES);
  const [relations, setRelations] = useState([]);
  const [selectedId, setSelectedId] = useState(STARTER_CLASSES[0].id);
  const [rightTab, setRightTab] = useState('inspector');
  const [activeCodeId, setActiveCodeId] = useState(STARTER_CLASSES[0].id);
  const [linkMode, setLinkMode] = useState(null); // relation kind while linking
  const [linkFrom, setLinkFrom] = useState(null);
  const canvasRef = useRef(null);
  const dragState = useRef(null);

  const selected = classes.find((c) => c.id === selectedId) || null;
  const javaFiles = useMemo(() => generateAllJava(classes, relations), [classes, relations]);

  const updateClass = useCallback((id, patch) => {
    setClasses((prev) => prev.map((c) => (c.id === id ? { ...c, ...patch } : c)));
  }, []);

  const addClass = () => {
    const c = newClass(60 + (classes.length % 4) * 40, 60 + (classes.length % 4) * 40);
    setClasses((prev) => [...prev, c]);
    setSelectedId(c.id);
    setRightTab('inspector');
  };

  const removeClass = (id) => {
    setClasses((prev) => prev.filter((c) => c.id !== id));
    setRelations((prev) => prev.filter((r) => r.fromId !== id && r.toId !== id));
    if (selectedId === id) setSelectedId(null);
  };

  // --- dragging ---
  const onBoxMouseDown = (e, cls) => {
    if (linkMode) return;
    const canvasRect = canvasRef.current.getBoundingClientRect();
    dragState.current = {
      id: cls.id,
      offsetX: e.clientX - canvasRect.left - cls.x,
      offsetY: e.clientY - canvasRect.top - cls.y,
    };
    window.addEventListener('mousemove', onWindowMouseMove);
    window.addEventListener('mouseup', onWindowMouseUp);
  };

  const onWindowMouseMove = (e) => {
    if (!dragState.current || !canvasRef.current) return;
    const canvasRect = canvasRef.current.getBoundingClientRect();
    const x = Math.max(0, e.clientX - canvasRect.left - dragState.current.offsetX);
    const y = Math.max(0, e.clientY - canvasRect.top - dragState.current.offsetY);
    updateClass(dragState.current.id, { x, y });
  };

  const onWindowMouseUp = () => {
    dragState.current = null;
    window.removeEventListener('mousemove', onWindowMouseMove);
    window.removeEventListener('mouseup', onWindowMouseUp);
  };

  // --- relations ---
  const onBoxClickForLink = (cls) => {
    if (!linkMode) {
      setSelectedId(cls.id);
      setRightTab('inspector');
      return;
    }
    if (!linkFrom) {
      setLinkFrom(cls.id);
      return;
    }
    if (linkFrom === cls.id) {
      setLinkFrom(null);
      return;
    }
    setRelations((prev) => [...prev, { id: uid('rel'), fromId: linkFrom, toId: cls.id, kind: linkMode }]);
    setLinkFrom(null);
    setLinkMode(null);
  };

  const removeRelation = (id) => setRelations((prev) => prev.filter((r) => r.id !== id));

  // --- attribute / method editing helpers ---
  const addAttr = () =>
    updateClass(selected.id, {
      attrs: [...selected.attrs, { id: uid('a'), visibility: '-', name: 'field', type: 'String' }],
    });
  const updateAttr = (attrId, patch) =>
    updateClass(selected.id, {
      attrs: selected.attrs.map((a) => (a.id === attrId ? { ...a, ...patch } : a)),
    });
  const removeAttr = (attrId) =>
    updateClass(selected.id, { attrs: selected.attrs.filter((a) => a.id !== attrId) });

  const addMethod = () =>
    updateClass(selected.id, {
      methods: [
        ...selected.methods,
        { id: uid('m'), visibility: '+', name: 'method', returnType: 'void', params: [] },
      ],
    });
  const updateMethod = (methodId, patch) =>
    updateClass(selected.id, {
      methods: selected.methods.map((m) => (m.id === methodId ? { ...m, ...patch } : m)),
    });
  const removeMethod = (methodId) =>
    updateClass(selected.id, { methods: selected.methods.filter((m) => m.id !== methodId) });

  const addParam = (methodId) => {
    const m = selected.methods.find((x) => x.id === methodId);
    updateMethod(methodId, { params: [...m.params, { id: uid('p'), name: 'arg', type: 'String' }] });
  };
  const updateParam = (methodId, paramId, patch) => {
    const m = selected.methods.find((x) => x.id === methodId);
    updateMethod(methodId, {
      params: m.params.map((p) => (p.id === paramId ? { ...p, ...patch } : p)),
    });
  };
  const removeParam = (methodId, paramId) => {
    const m = selected.methods.find((x) => x.id === methodId);
    updateMethod(methodId, { params: m.params.filter((p) => p.id !== paramId) });
  };

  const downloadFile = (filename, source) => {
    const blob = new Blob([source], { type: 'text/x-java-source' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    a.click();
    URL.revokeObjectURL(url);
  };

  const downloadAll = () => javaFiles.forEach((f) => downloadFile(f.filename, f.source));

  const activeCode = javaFiles.find((f) => f.id === activeCodeId) || javaFiles[0];

  return (
    <div className="app">
      <header className="topbar">
        <div className="brand">
          <span className="brand-mark">UML</span>
          <div>
            <h1>Class diagram forge</h1>
            <p>Draft classes, wire relationships, generate Java.</p>
          </div>
        </div>
        <button className="btn btn-primary" onClick={addClass}>
          + Add class
        </button>
      </header>

      <div className="workbench">
        <aside className="rail rail-left">
          <section>
            <h2>Classes</h2>
            <ul className="class-list">
              {classes.map((c) => (
                <li
                  key={c.id}
                  className={c.id === selectedId ? 'active' : ''}
                  onClick={() => {
                    setSelectedId(c.id);
                    setRightTab('inspector');
                  }}
                >
                  <span>{c.name || 'Untitled'}</span>
                  <button
                    className="icon-btn"
                    title="Delete class"
                    onClick={(e) => {
                      e.stopPropagation();
                      removeClass(c.id);
                    }}
                  >
                    ×
                  </button>
                </li>
              ))}
              {classes.length === 0 && <li className="empty">No classes yet.</li>}
            </ul>
          </section>

          <section>
            <h2>Relationships</h2>
            <p className="hint">
              {linkMode
                ? linkFrom
                  ? 'Now click the target class.'
                  : `Click the source class for ${linkMode}.`
                : 'Pick a type, then click two classes.'}
            </p>
            <div className="relation-buttons">
              {RELATION_KINDS.map((r) => (
                <button
                  key={r.kind}
                  className={`btn btn-tag ${linkMode === r.kind ? 'active' : ''}`}
                  title={r.hint}
                  onClick={() => {
                    setLinkFrom(null);
                    setLinkMode(linkMode === r.kind ? null : r.kind);
                  }}
                >
                  {r.label}
                </button>
              ))}
            </div>
            <ul className="relation-list">
              {relations.map((r) => {
                const from = classes.find((c) => c.id === r.fromId);
                const to = classes.find((c) => c.id === r.toId);
                if (!from || !to) return null;
                return (
                  <li key={r.id}>
                    <span>
                      {from.name} → {to.name}
                      <em>{r.kind}</em>
                    </span>
                    <button className="icon-btn" onClick={() => removeRelation(r.id)}>
                      ×
                    </button>
                  </li>
                );
              })}
            </ul>
          </section>
        </aside>

        <main className="canvas-wrap" ref={canvasRef}>
          <svg className="relation-svg" width="100%" height="100%">
            <defs>
              <marker id="arrow-hollow" markerWidth="16" markerHeight="14" refX="15" refY="7" orient="auto">
                <path d="M0,0 L15,7 L0,14 Z" className="marker-hollow" />
              </marker>
              <marker id="arrow-open" markerWidth="12" markerHeight="12" refX="10" refY="6" orient="auto">
                <path d="M0,0 L10,6 L0,12" className="marker-open" />
              </marker>
              <marker id="diamond-filled" markerWidth="18" markerHeight="12" refX="16" refY="6" orient="auto">
                <path d="M0,6 L8,0 L16,6 L8,12 Z" className="marker-filled" />
              </marker>
              <marker id="diamond-open" markerWidth="18" markerHeight="12" refX="16" refY="6" orient="auto">
                <path d="M0,6 L8,0 L16,6 L8,12 Z" className="marker-hollow" />
              </marker>
            </defs>
            {relations.map((r) => {
              const from = classes.find((c) => c.id === r.fromId);
              const to = classes.find((c) => c.id === r.toId);
              if (!from || !to) return null;
              const { d } = relationPath(from, to);
              return (
                <path
                  key={r.id}
                  d={d}
                  className={`relation-line kind-${r.kind}`}
                  markerEnd={markerFor(r.kind)}
                />
              );
            })}
          </svg>

          {classes.map((cls) => (
            <div
              key={cls.id}
              className={
                'class-box' +
                (cls.id === selectedId ? ' selected' : '') +
                (linkFrom === cls.id ? ' link-source' : '') +
                (linkMode ? ' linkable' : '')
              }
              style={{ left: cls.x, top: cls.y, width: BOX_WIDTH }}
              onMouseDown={(e) => onBoxMouseDown(e, cls)}
              onClick={() => onBoxClickForLink(cls)}
            >
              <div className="class-box-header">
                {cls.isInterface && <span className="stereotype">«interface»</span>}
                {cls.isAbstract && !cls.isInterface && <span className="stereotype">«abstract»</span>}
                <strong>{cls.name || 'Untitled'}</strong>
              </div>
              <div className="class-box-section">
                {cls.attrs.length === 0 && <span className="muted-row">&nbsp;</span>}
                {cls.attrs.map((a) => (
                  <div key={a.id} className="row">
                    {a.visibility}
                    {a.name}: {a.type}
                  </div>
                ))}
              </div>
              <div className="class-box-section">
                {cls.methods.length === 0 && <span className="muted-row">&nbsp;</span>}
                {cls.methods.map((m) => (
                  <div key={m.id} className="row">
                    {m.visibility}
                    {m.name}({m.params.map((p) => p.type).join(', ')}): {m.returnType}
                  </div>
                ))}
              </div>
            </div>
          ))}
        </main>

        <aside className="rail rail-right">
          <div className="tabs">
            <button className={rightTab === 'inspector' ? 'active' : ''} onClick={() => setRightTab('inspector')}>
              Inspector
            </button>
            <button className={rightTab === 'code' ? 'active' : ''} onClick={() => setRightTab('code')}>
              Java output
            </button>
          </div>

          {rightTab === 'inspector' && (
            <div className="inspector">
              {!selected && <p className="hint">Select a class on the canvas to edit it.</p>}
              {selected && (
                <>
                  <label className="field">
                    <span>Name</span>
                    <input
                      value={selected.name}
                      onChange={(e) => updateClass(selected.id, { name: e.target.value })}
                    />
                  </label>
                  <div className="checkbox-row">
                    <label>
                      <input
                        type="checkbox"
                        checked={selected.isAbstract}
                        onChange={(e) => updateClass(selected.id, { isAbstract: e.target.checked })}
                      />
                      Abstract
                    </label>
                    <label>
                      <input
                        type="checkbox"
                        checked={selected.isInterface}
                        onChange={(e) => updateClass(selected.id, { isInterface: e.target.checked })}
                      />
                      Interface
                    </label>
                  </div>

                  <div className="section-heading">
                    <h3>Attributes</h3>
                    <button className="btn btn-small" onClick={addAttr}>
                      + Attribute
                    </button>
                  </div>
                  {selected.attrs.map((a) => (
                    <div key={a.id} className="member-row">
                      <select value={a.visibility} onChange={(e) => updateAttr(a.id, { visibility: e.target.value })}>
                        {VISIBILITIES.map((v) => (
                          <option key={v} value={v}>
                            {v}
                          </option>
                        ))}
                      </select>
                      <input
                        placeholder="name"
                        value={a.name}
                        onChange={(e) => updateAttr(a.id, { name: e.target.value })}
                      />
                      <input
                        placeholder="type"
                        value={a.type}
                        onChange={(e) => updateAttr(a.id, { type: e.target.value })}
                      />
                      <button className="icon-btn" onClick={() => removeAttr(a.id)}>
                        ×
                      </button>
                    </div>
                  ))}

                  <div className="section-heading">
                    <h3>Methods</h3>
                    <button className="btn btn-small" onClick={addMethod}>
                      + Method
                    </button>
                  </div>
                  {selected.methods.map((m) => (
                    <div key={m.id} className="method-block">
                      <div className="member-row">
                        <select value={m.visibility} onChange={(e) => updateMethod(m.id, { visibility: e.target.value })}>
                          {VISIBILITIES.map((v) => (
                            <option key={v} value={v}>
                              {v}
                            </option>
                          ))}
                        </select>
                        <input
                          placeholder="name"
                          value={m.name}
                          onChange={(e) => updateMethod(m.id, { name: e.target.value })}
                        />
                        <input
                          placeholder="return type"
                          value={m.returnType}
                          onChange={(e) => updateMethod(m.id, { returnType: e.target.value })}
                        />
                        <button className="icon-btn" onClick={() => removeMethod(m.id)}>
                          ×
                        </button>
                      </div>
                      <div className="params">
                        {m.params.map((p) => (
                          <div key={p.id} className="member-row param-row">
                            <input
                              placeholder="param"
                              value={p.name}
                              onChange={(e) => updateParam(m.id, p.id, { name: e.target.value })}
                            />
                            <input
                              placeholder="type"
                              value={p.type}
                              onChange={(e) => updateParam(m.id, p.id, { type: e.target.value })}
                            />
                            <button className="icon-btn" onClick={() => removeParam(m.id, p.id)}>
                              ×
                            </button>
                          </div>
                        ))}
                        <button className="btn btn-small ghost" onClick={() => addParam(m.id)}>
                          + param
                        </button>
                      </div>
                    </div>
                  ))}
                </>
              )}
            </div>
          )}

          {rightTab === 'code' && (
            <div className="code-panel">
              <div className="code-tabs">
                {javaFiles.map((f) => (
                  <button
                    key={f.id}
                    className={activeCodeId === f.id ? 'active' : ''}
                    onClick={() => setActiveCodeId(f.id)}
                  >
                    {f.filename}
                  </button>
                ))}
              </div>
              {activeCode && (
                <>
                  <pre className="code-block">
                    <code>{activeCode.source}</code>
                  </pre>
                  <button className="btn btn-small" onClick={() => downloadFile(activeCode.filename, activeCode.source)}>
                    Download {activeCode.filename}
                  </button>
                </>
              )}
              {javaFiles.length > 1 && (
                <button className="btn btn-primary btn-full" onClick={downloadAll}>
                  Download all .java files
                </button>
              )}
              {javaFiles.length === 0 && <p className="hint">Add a class to see generated Java.</p>}
            </div>
          )}
        </aside>
      </div>
    </div>
  );
}
