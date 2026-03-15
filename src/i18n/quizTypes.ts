export type TVal = 'T' | 'F';

export type CellSpec =
  | { kind: 'label'; text: string }
  | { kind: 'given'; val: TVal }
  | { kind: 'focus'; val: TVal }
  | { kind: 'key';   val: TVal };

export interface PanelDef {
  title: string;
  headers: string[];
  rows: CellSpec[][];
  note: string;
  visual?: 'negation-venn';
}

export interface QuestionData {
  id: number;
  category: string;
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
  panel: PanelDef;
}
