import { PayloadAction, createSlice } from '@reduxjs/toolkit';

import { performFormat } from './output/format';
import { performGistLoad } from './output/gist';

export const mainSnippet = `fn main() {
    println!("Hello, world!");
}`;

const slice = createSlice({
  name: 'code',
  initialState: `// Adapted from Helix (https://github.com/helix-editor/helix/pull/291).
//
// In Helix, each pane shows a document. Cutting a selection removes the
// selected text from that document and saves it in a register (a named clipboard).
//
// The delete_selection command calls current to get the active pane and its
// document. If current takes &mut self, those references keep the whole
// editor borrowed. How can the command also borrow a register?

use std::collections::BTreeMap;
use std::ops::Range;

struct Editor {
    tree: PaneTree,
    documents: Vec<Document>,
    registers: BTreeMap<char, String>,
}

struct PaneTree {
    panes: Vec<Pane>,
    focus: usize,
}

struct Pane {
    id: usize,
    document: usize,
}

struct Document {
    text: String,
    selections: Vec<Range<usize>>, // Each pane has its own selection.
}

impl Editor {
    // The view declares which fields current borrows, leaving registers available.
    // Run the example, then replace &mut {mut tree, mut documents} self
    // with &mut self and run it again.
    fn current(&mut {mut tree, mut documents} self) -> (&mut Pane, &mut Document) {
        let pane = &mut self.tree.panes[self.tree.focus];
        let doc = &mut self.documents[pane.document];
        (pane, doc)
    }

    fn open(text: &str, selection: Range<usize>) -> Self {
        Self {
            tree: PaneTree {
                panes: vec![Pane { id: 0, document: 0 }],
                focus: 0,
            },
            documents: vec![Document {
                text: text.to_owned(),
                selections: vec![selection],
            }],
            registers: BTreeMap::new(),
        }
    }
}

fn delete_selection(editor: &mut Editor, name: char) {
    let (pane, doc) = editor.current();
    let register = editor.registers.entry(name).or_default();
    delete_selection_impl(register, doc, pane.id);
}

// Helix shares this helper with its change_selection command.
fn delete_selection_impl(register: &mut String, doc: &mut Document, pane_id: usize) {
    let selection = &mut doc.selections[pane_id];
    *register = doc.text.drain(selection.clone()).collect();
    selection.end = selection.start;
}

fn main() {
    // The word "the" appears twice. Select the second "the " and cut it.
    let mut editor = Editor::open("Open the the file.", 9..13);
    println!("Before: {}", editor.documents[0].text);
    delete_selection(&mut editor, 'a');
    println!("After:  {}", editor.documents[0].text);
}
`,
  reducers: {
    editCode: (_state, action: PayloadAction<string>) => action.payload,

    addMainFunction: (state) => `${state}\n\n${mainSnippet}`,

    addImport: (state, action: PayloadAction<string>) => action.payload + state,

    addCrateType: (state, action: PayloadAction<string>) =>
      `#![crate_type = "${action.payload}"]\n${state}`,

    enableFeatureGate: (state, action: PayloadAction<string>) =>
      `#![feature(${action.payload})]\n${state}`,
  },
  extraReducers: (builder) => {
    builder
      .addCase(performGistLoad.pending, () => '')
      .addCase(performGistLoad.fulfilled, (_state, action) => action.payload.code)
      .addCase(performFormat.fulfilled, (_state, action) => action.payload.code);
  },
});

export const { editCode, addMainFunction, addImport, addCrateType, enableFeatureGate } =
  slice.actions;

export default slice.reducer;
