import { PayloadAction, createSlice } from '@reduxjs/toolkit';

import { performFormat } from './output/format';
import { performGistLoad } from './output/gist';

export const mainSnippet = `fn main() {
    println!("Hello, world!");
}`;

const slice = createSlice({
  name: 'code',
  initialState: `// Simplified from Helix. Try replacing the receiver below with plain &mut self.
impl Editor {
    fn current(&mut {mut tree, mut documents} self) -> (&mut Pane, &mut Document) {
        let pane = &mut self.tree.panes[self.tree.focus];
        let doc = &mut self.documents[pane.doc];
        (pane, doc)
    }
}

fn delete_selection(editor: &mut Editor, name: char) {
    let (pane, doc) = editor.current();
    let register = editor.registers.get_or_insert(name);
    delete_selection_impl(register, doc, pane.id);
}

struct Editor {
    tree: PaneTree,
    documents: Vec<Document>,
    registers: Registers,
}

struct PaneTree { focus: usize, panes: Vec<Pane> }
struct Pane { id: usize, doc: usize }
struct Document { text: String, selections: Vec<std::ops::Range<usize>> }
type Register = String;

#[derive(Default)]
struct Registers(std::collections::BTreeMap<char, Register>);

impl Registers {
    fn get_or_insert(&mut self, name: char) -> &mut Register {
        self.0.entry(name).or_default()
    }
}

fn delete_selection_impl(register: &mut Register, doc: &mut Document, pane_id: usize) {
    let selection = &mut doc.selections[pane_id];
    *register = doc.text.drain(selection.clone()).collect();
    selection.end = selection.start;
}

fn main() {
    let mut editor = Editor {
        tree: PaneTree { focus: 0, panes: vec![Pane { id: 0, doc: 0 }] },
        documents: vec![Document { text: "Hello, Helix!".into(), selections: vec![7..12] }],
        registers: Registers::default(),
    };

    delete_selection(&mut editor, 'a');
    println!("Register a: {}", editor.registers.0[&'a']);
    println!("Document: {}", editor.documents[0].text);
}`,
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
