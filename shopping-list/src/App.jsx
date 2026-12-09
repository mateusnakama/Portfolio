import { useState } from 'react'
import './App.css'

let nextId = 1
const makeId = () => `id-${nextId++}`

function createGroup(name) {
  return { id: makeId(), name, items: [], children: [] }
}

function updateGroupById(groups, groupId, transform) {
  return groups.map(g => {
    if (g.id === groupId) return transform(g)
    if (g.children.length) {
      return { ...g, children: updateGroupById(g.children, groupId, transform) }
    }
    return g
  })
}

function removeGroupById(groups, groupId) {
  return groups
    .filter(g => g.id !== groupId)
    .map(g =>
      g.children.length
        ? { ...g, children: removeGroupById(g.children, groupId) }
        : g
    )
}

function AddMenu({ onAddItem, onAddSubgroup }) {
  const [open, setOpen] = useState(false)

  function choose(action) {
    action()
    setOpen(false)
  }

  function handleBlur(e) {
    if (!e.currentTarget.contains(e.relatedTarget)) setOpen(false)
  }

  return (
    <div className="add-menu" onBlur={handleBlur}>
      <button
        title="Add an item or subgroup"
        onClick={() => setOpen(!open)}
      >
        +
      </button>

      {open && (
        <div className="add-popup">
          <button onClick={() => choose(onAddItem)}>Add item</button>
          <button onClick={() => choose(onAddSubgroup)}>Add subgroup</button>
        </div>
      )}
    </div>
  )
}

function Group({ group, addSubgroup, renameGroup, addItem, updateItem, removeItem, removeGroup }) {
  return (
    <div className="group" data-group-id={group.id}>
      <div className="group-header">
        <textarea
          className="group-name"
          rows={1}
          value={group.name}
          onChange={e => renameGroup(group.id, e.target.value)}
          onKeyDown={e => e.key === 'Enter' && e.preventDefault()}
        />
        <AddMenu
          onAddItem={() => addItem(group.id)}
          onAddSubgroup={() => addSubgroup(group.id)}
        />
        <button 
          className="close"
          title="Close"
          onClick={() => removeGroup(group.id)}
        >
          ×
        </button>
      </div>

      <ul className="list">
        {group.items.filter(it => !it.checked).map(it => (
          <li key={it.id} className="list-item">
            <input
              className="checkbox"
              type="checkbox"
              checked={it.checked}
              onChange={() => updateItem(group.id, it.id, { checked: true })}
            />
            <textarea
              className="list-content"
              rows={1}
              value={it.text}
              placeholder="New item…"
              onChange={e => updateItem(group.id, it.id, { text: e.target.value })}
              onKeyDown={e => e.key === 'Enter' && e.preventDefault()}
            />
            <button 
              className="close"
              title="Close"
              onClick={() => removeItem(group.id, it.id)}
            >
              ×
            </button>
          </li>
        ))}
      </ul>

      {group.items.some(it => it.checked) && (
        <>
          <h3 className="completed">Completed</h3>
          <ul className="list checked-list">
            {group.items.filter(it => it.checked).map(it => (
              <li key={it.id} className="list-item">
                <input
                  type="checkbox"
                  checked
                  onChange={() => updateItem(group.id, it.id, { checked: false })}
                />
                <span className="struck">{it.text || '(empty)'}</span>
                <button 
                  className="close"
                  title="Close"
                  onClick={() => removeItem(group.id, it.id)}
                >
                  ×
                </button>
              </li>
            ))}
          </ul>
        </>
      )}

      {group.children.length > 0 && (
        <div className="subgroups">
          {group.children.map(child => (
            <Group
              key={child.id}
              group={child}
              addSubgroup={addSubgroup}
              renameGroup={renameGroup}
              addItem={addItem}
              updateItem={updateItem}
              removeItem={removeItem}
              removeGroup={removeGroup}
            />
          ))}
        </div>
      )}
    </div>
  )
}

function ShoppingList() {
  const [groups, setGroups] = useState([createGroup('Group 1')])

  function addGroup() {
    setGroups(prev => [...prev, createGroup(`Group ${prev.length + 1}`)])
  }

  function addSubgroup(groupId) {
    setGroups(prev =>
      updateGroupById(prev, groupId, g => ({
        ...g,
        children: [...g.children, createGroup('Subgroup')],
      }))
    )
  }

  function renameGroup(groupId, name) {
    setGroups(prev => updateGroupById(prev, groupId, g => ({ ...g, name })))
  }

  function addItem(groupId) {
    setGroups(prev =>
      updateGroupById(prev, groupId, g => ({
        ...g,
        items: [...g.items, { id: makeId(), text: '', checked: false }],
      }))
    )
  }

  function updateItem(groupId, itemId, patch) {
    setGroups(prev =>
      updateGroupById(prev, groupId, g => ({
        ...g,
        items: g.items.map(it => (it.id === itemId ? { ...it, ...patch } : it)),
      }))
    )
  }

  function removeItem(groupId, itemId) {
    setGroups(prev =>
      updateGroupById(prev, groupId, g => ({
        ...g,
        items: g.items.filter(it => it.id !== itemId),
      }))
    )
  }

  function removeGroup(groupId) {
    setGroups(prev => removeGroupById(prev, groupId))
  }

  return (
    <div className="main">
      <h1 className="title">Task List</h1>
      <div className="toolbar">
        <button className="add-group" onClick={addGroup}>Add Group</button>
      </div>
      <div className="content-wrapper">
        <div className="groups-container">
          {groups.map(g => (
            <Group
              key={g.id}
              group={g}
              addSubgroup={addSubgroup}
              renameGroup={renameGroup}
              addItem={addItem}
              updateItem={updateItem}
              removeItem={removeItem}
              removeGroup={removeGroup}
            />
          ))}
        </div>
      </div>
    </div>
  )
}

export default ShoppingList