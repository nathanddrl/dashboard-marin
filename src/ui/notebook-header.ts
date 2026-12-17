import '@/ui/notebook-header.css'
import { element } from '@/ui/element'

/** Titre du carnet. Le décalage orange imite deux encres mal calées. */
export function createNotebookTitle(): HTMLElement {
  const root = element('div', 'notebook-title')
  root.append(
    element('h1', 'notebook-title__name', 'Dashboard Marin'),
    element('p', 'notebook-title__note', 'nom de travail'),
  )
  return root
}
