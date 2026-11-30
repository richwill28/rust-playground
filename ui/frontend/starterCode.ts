export const mainSnippet = `fn main() {
    println!("Hello, world!");
}`;

export const starterCode = `// Adapted from Helix (https://github.com/helix-editor/helix/pull/291).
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
`;

// Untagged browser state from the original Helix release contains this exact text.
const previousHelixStarter = `// Simplified from Helix. Try replacing the receiver below with plain &mut self.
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
}`;

export function restoreEditorCode(code: string, useStarterCode?: boolean): string {
  const isLegacyStarter = useStarterCode === undefined && (code === previousHelixStarter || code === mainSnippet);
  if (useStarterCode === true || isLegacyStarter) return starterCode;
  return code;
}
