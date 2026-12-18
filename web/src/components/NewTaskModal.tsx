import { useState } from 'react'
import { PROJECTS } from '../api/seed'
import { createTask, useStore } from '../api/store'
import type { Stage, Task } from '../api/types'
import { Modal } from './ui'

export function NewTaskModal({ onClose, stage }: { onClose: () => void; stage?: Stage }) {
  const devs = useStore((s) => s.developers)
  const [title, setTitle] = useState('')
  const [project, setProject] = useState(PROJECTS[0])
  const [assigneeId, setAssignee] = useState(devs[0].id)
  const [priority, setPriority] = useState<Task['priority']>('medium')
  const [description, setDescription] = useState('')
  const ok = title.trim().length > 2
  return (
    <Modal onClose={onClose}>
      <h3>New task</h3>
      <p className="sub" style={{ marginBottom: 18 }}>The task starts in triage. The triage agent picks it up right away.</p>
      <div className="stack" style={{ gap: 14 }}>
        <label className="field">
          Title
          <input className="input" autoFocus value={title} onChange={(e) => setTitle(e.target.value)} placeholder="e.g. Export readiness results as PDF" />
        </label>
        <div className="grid-2" style={{ gap: 12 }}>
          <label className="field">
            Project
            <select className="select" value={project} onChange={(e) => setProject(e.target.value)}>
              {PROJECTS.map((p) => (
                <option key={p}>{p}</option>
              ))}
            </select>
          </label>
          <label className="field">
            Assignee
            <select className="select" value={assigneeId} onChange={(e) => setAssignee(e.target.value)}>
              {devs.map((d) => (
                <option key={d.id} value={d.id}>
                  {d.name}
                </option>
              ))}
            </select>
          </label>
        </div>
        <label className="field">
          Priority
          <div className="seg">
            {(['low', 'medium', 'high'] as const).map((p) => (
              <button key={p} className={priority === p ? 'on' : ''} onClick={() => setPriority(p)} style={{ height: 32, textTransform: 'capitalize' }}>
                {p}
              </button>
            ))}
          </div>
        </label>
        <label className="field">
          Description
          <textarea className="textarea" value={description} onChange={(e) => setDescription(e.target.value)} placeholder="What should be true when this is done?" />
        </label>
      </div>
      <div className="row" style={{ justifyContent: 'flex-end', marginTop: 20 }}>
        <button className="btn" onClick={onClose}>Cancel</button>
        <button
          className="btn primary"
          disabled={!ok}
          onClick={() => {
            createTask({ title: title.trim(), project, assigneeId, priority, description, stage })
            onClose()
          }}
        >
          Create task
        </button>
      </div>
    </Modal>
  )
}
