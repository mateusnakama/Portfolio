import { useState } from 'react'
import './App.css'

let nextId = 1
const makeId = () => `id-${nextId++}`

// ---- Step 1: recursive data model ----
function createGroup(name) {
  return { id: makeId(), name, items: [], children: [] }
}

// ---- Step 2: recursive update helper ----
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

function removeGroup(groupId) {
  setGroups(prev => removeGroupById(prev, groupId))
}

// ---- Step 3: recursive Group component ----
function Group({ group, depth, addSubgroup, renameGroup, addItem, updateItem, removeItem }) {
  return (
    <div className="group" data-group-id={group.id} style={{ marginLeft: depth * 16 }}>
      <div className="group-header">
        <input
          className="group-name"
          value={group.name}
          onChange={e => renameGroup(group.id, e.target.value)}
        />
        <button onClick={() => addItem(group.id)}>+ Item</button>
        <button onClick={() => addSubgroup(group.id)}>+ Subgroup</button>
        <button className="li-button" onClick={() => removeGroup(group.id)}>×</button>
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
            <input
              className="li-input"
              type="text"
              value={it.text}
              placeholder="New item…"
              onChange={e => updateItem(group.id, it.id, { text: e.target.value })}
            />
            <button className="li-button" onClick={() => removeItem(group.id, it.id)}>×</button>
          </li>
        ))}
      </ul>

      {group.items.some(it => it.checked) && (
        <>
          <h3 className="checked-heading">Completed</h3>
          <ul className="list checked-list">
            {group.items.filter(it => it.checked).map(it => (
              <li key={it.id} className="list-item">
                <input
                  type="checkbox"
                  checked
                  onChange={() => updateItem(group.id, it.id, { checked: false })}
                />
                <span className="struck">{it.text || '(empty)'}</span>
                <button className="li-button" onClick={() => removeItem(group.id, it.id)}>×</button>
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
              depth={depth + 1}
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

// ---- Step 4: parent with state + actions ----
function ShoppingList() {
  const [groups, setGroups] = useState([createGroup('Ungrouped')])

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

  return (
    <div className="main">
      <h1 className="title">Shopping List</h1>
      <div className="toolbar">
        <button className="add-group" onClick={addGroup}>Add Group</button>
      </div>
      <div className="content-wrapper">
        <div className="groups-container">
          {groups.map(g => (
            <Group
              key={g.id}
              group={g}
              depth={0}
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