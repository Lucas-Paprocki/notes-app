'use client';



/*
use state is used for the array of boxes 
*/

import { useState, useEffect } from 'react';

type EntryData = {
  id: number;
  title: string;
  body: string;
  working: boolean;
  finished: boolean;
};

function saveAsMarkdown(content: string, filename = 'note.md') {
  const safe = filename.trim().replace(/[\\/:*?"<>|]/g, '_') || 'note';
  const name = safe.endsWith('.md') ? safe : `${safe}.md`;

  const blob = new Blob([content], { type: 'text/markdown;charset=utf-8' });
  const url = URL.createObjectURL(blob);

  const a = document.createElement('a');
  a.href = url;
  a.download = name;
  document.body.appendChild(a);
  a.click();
  a.remove();

  URL.revokeObjectURL(url);
}

function toMarkdown(pageTitle: string, name: string, entries: EntryData[]) {
  const parts: string[] = [];

  parts.push(`# ${pageTitle || 'Untitled'}`);
  if (name) parts.push(`*by ${name}*`);

  for (const e of entries) {
    const status = [e.working && 'Working', e.finished && 'Finished']
      .filter(Boolean)
      .join(', ');

    parts.push(
      [
        `## ${e.title || 'Untitled entry'}`,
        status ? `**Status:** ${status}` : '',
        e.body,
      ]
        .filter(Boolean)
        .join('\n\n')
    );
  }

  return parts.join('\n\n') + '\n';
}

/*
handle imput function makes possibility of text box expanding instead of scrolling
*/

function handleInput(e: React.FormEvent<HTMLTextAreaElement>) {
  const textarea = e.currentTarget;
  textarea.style.height = 'auto';
  textarea.style.height = `${textarea.scrollHeight}px`;
}

/*
Head is the title of each text box, new one created with each new text box
*/



function EditTitle ({name1, onChange,}: {name1: string; onChange: (name1: string) => void;}) {

/*
Editing features are  a boolean, whether they are editing the name or not, shows false so you need ot click on button first 
draft features use the name that is saved in home  
*/

const [editing, setEditing] = useState(false);
const [draft, setDraft] = useState(name1);

/*
trims the draft before saving so ther is no whitespace, auto saves when editing is escaped 
*/

function save(){
  onChange(draft.trim());
  setEditing(false);
}


/*
It automatically focuses, pulls from draft and displays your name here 
e.target.value stores new text as draft
onBlur automatilly saves when focus is lost 
onKeyDown makes a new event where if enter is pressed it saves, and if escape is pressed editing stops 
*/

if (editing) {
  return (
  <input 
    autoFocus
    value={draft}
    placeholder='your title here'
    onChange={(e)=> setDraft(e.target.value)}
    onBlur={save}
    onKeyDown={(e) => {if (e.key === 'Enter') save(); if(e.key === 'Escape') setEditing(false);}}
    />
  );
}

/*
Once you click on button, and editing is set to true
when clicked, the editing is flipped to true 
the saved name is copied back to draft to be edited, name and draft are always same value 
the entered name, or 'your name here is showed in the button'
*/

return (
  <button
    className= 'name-button'
    onClick={() => {setDraft(name1); setEditing(true);}}
  >

  {name1 || 'your title here'}

  </button>
)
}

type Patch = Partial<Omit<EntryData, 'id'>>;

function Head({ entry, onChange }: { entry: EntryData; onChange: (p: Patch) => void }) {
  return (
    <div className="title">
      <h3>
        <textarea
          placeholder="insert title"
          value={entry.title}
          onChange={(e) => onChange({ title: e.target.value })}
          onInput={handleInput}
        />
      </h3>
      <div className="check-group">
        <label className="check">
          <input
            type="checkbox"
            checked={entry.working}
            onChange={(e) => onChange({ working: e.target.checked })}
          />
          Working
        </label>
        <label className="check">
          <input
            type="checkbox"
            checked={entry.finished}
            onChange={(e) => onChange({ finished: e.target.checked })}
          />
          Finished
        </label>
      </div>
    </div>
  );
}

function Textbox({ entry, onChange }: { entry: EntryData; onChange: (p: Patch) => void }) {
  return (
    <div className="textblock">
      <textarea
        placeholder="Write away!"
        value={entry.body}
        onChange={(e) => onChange({ body: e.target.value })}
        onInput={handleInput}
      />
    </div>
  );
}

function Entry({ entry, onChange }: { entry: EntryData; onChange: (p: Patch) => void }) {
  return (
    <div className="full-entry">
      <Head entry={entry} onChange={onChange} />
      <Textbox entry={entry} onChange={onChange} />
    </div>
  );
}

/*
Name is saved in home,
onChange is what edits the name and also saved in home 
*/

function EditName ({name, onChange,}: {name: string; onChange: (name: string) => void;}) {

/*
Editing features are  a boolean, whether they are editing the name or not, shows false so you need ot click on button first 
draft features use the name that is saved in home 
*/

const [editing, setEditing] = useState(false);
const [draft, setDraft] = useState(name);

/*
trims the draft before saving so ther is no whitespace, auto saves when editing is escaped 
*/

function save(){
  onChange(draft.trim());
  setEditing(false);
}


/*
It automatically focuses, pulls from draft and displays your name here 
e.target.value stores new text as draft
onBlur automatilly saves when focus is lost 
onKeyDown makes a new event where if enter is pressed it saves, and if escape is pressed editing stops 
*/

if (editing) {
  return (
  <input 
    autoFocus
    value={draft}
    placeholder='your name here'
    onChange={(e)=> setDraft(e.target.value)}
    onBlur={save}
    onKeyDown={(e) => {if (e.key === 'Enter') save(); if(e.key === 'Escape') setEditing(false);}}
    />
  );
}

/*
Once you click on button, and editing is set to true
when clicked, the editing is flipped to true 
the saved name is copied back to draft to be edited, name and draft are always same value 
the entered name, or 'your name here is showed in the button'
*/

return (
  <button
    className= 'name-button'
    onClick={() => {setDraft(name); setEditing(true);}}
  >

  {name || 'your name here'}

  </button>
)
}

export default function Home() {
  const [entries, setEntries] = useState<EntryData[]>([
    { id: 0, title: '', body: '', working: false, finished: false },
  ]);
  const [title, setTitle] = useState('');
  const [name, setName] = useState('');

  function addBox() {
    setEntries((prev) => [
      ...prev,
      { id: Date.now(), title: '', body: '', working: false, finished: false },
    ]);
  }

  function updateEntry(id: number, patch: Patch) {
    setEntries((prev) => prev.map((e) => (e.id === id ? { ...e, ...patch } : e)));
  }

  function handleSave() {
  saveAsMarkdown(toMarkdown(title, name, entries), title || 'note');
  }

    useEffect(() => {
    function handleKeyDown(e: KeyboardEvent) {
      if (e.ctrlKey && e.key.toLowerCase() === 'a') {
        e.preventDefault();
        addBox();
      }
    }
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  useEffect(() => {
    function handleKeyDown(e: KeyboardEvent) {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 's') {
        e.preventDefault();
        handleSave();
      }
    }
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [title, name, entries]);

  return (
    <main>
      <div className="top">
        <h1>
          <EditTitle name1={title} onChange={setTitle} />
        </h1>
        <h2>
          welcome, <EditName name={name} onChange={setName} />
        </h2>
      </div>
      <div className="button-stack">
        <button className="markdown" onClick={handleSave}>
          Save
        </button>
        <button className="entry-button" onClick={addBox}>+</button>
      </div>
      <div className="entry-func">
        {entries.map((entry) => (
          <Entry
            key={entry.id}
            entry={entry}
            onChange={(patch) => updateEntry(entry.id, patch)}
          />
        ))}
      </div>
    </main>
  );
}
