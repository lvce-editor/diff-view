import type { VirtualDomNode } from '@lvce-editor/virtual-dom-worker'
import { AriaRoles } from '@lvce-editor/constants'
import { text, VirtualDomElements } from '@lvce-editor/virtual-dom-worker'
import type { DiffNotice } from '../DiffNotice/DiffNotice.ts'
import * as ActionName from '../ActionName/ActionName.ts'
import * as ClassNames from '../ClassNames/ClassNames.ts'
import * as DiffStrings from '../DiffStrings/DiffStrings.ts'
import * as DomEventListenerFunctions from '../DomEventListenerFunctions/DomEventListenerFunctions.ts'

const noticeWithButtonNode: VirtualDomNode = {
  childCount: 2,
  className: ClassNames.DiffComputationNotice,
  role: AriaRoles.Status,
  type: VirtualDomElements.Div,
}

const noticeWithoutButtonNode: VirtualDomNode = {
  childCount: 1,
  className: ClassNames.DiffComputationNotice,
  role: AriaRoles.Status,
  type: VirtualDomElements.Div,
}

const messageNode: VirtualDomNode = {
  childCount: 1,
  className: ClassNames.DiffComputationNoticeMessage,
  type: VirtualDomElements.Div,
}

const computeAnywayButtonNode: VirtualDomNode = {
  childCount: 1,
  className: ClassNames.DiffComputationNoticeButton,
  name: ActionName.ComputeDiffAnyway,
  onClick: DomEventListenerFunctions.HandleClickAction,
  type: VirtualDomElements.Button,
}

// Binary content has no text diff to compute, so its notice opens the file instead of offering Compute Anyway.
const openFileButtonNode: VirtualDomNode = {
  childCount: 1,
  className: ClassNames.DiffComputationNoticeButton,
  name: ActionName.OpenFile,
  onClick: DomEventListenerFunctions.HandleClickAction,
  type: VirtualDomElements.Button,
}

const getDiffNoticeMessage = (diffNotice: DiffNotice, maxFileSize: number, maxComputationTime: number): string => {
  switch (diffNotice) {
    case 'binary':
      return DiffStrings.binaryFilesDiffer()
    case 'providerTooLarge':
      return DiffStrings.diffProviderTooLarge()
    case 'timeout':
      return DiffStrings.diffComputationStopped(maxComputationTime)
    default:
      return DiffStrings.diffTooLarge(maxFileSize)
  }
}

// Shown instead of the diff when it was not computed. A provider that refused to read a file cannot be
// retried with the limits removed, so only size and time limits offer "Compute Anyway".
export const getDiffNoticeDom = (diffNotice: DiffNotice, maxFileSize: number, maxComputationTime: number): readonly VirtualDomNode[] => {
  const message = text(getDiffNoticeMessage(diffNotice, maxFileSize, maxComputationTime))
  if (diffNotice === 'binary') {
    return [noticeWithButtonNode, messageNode, message, openFileButtonNode, text(DiffStrings.openFile())]
  }
  if (diffNotice === 'providerTooLarge') {
    return [noticeWithoutButtonNode, messageNode, message]
  }
  return [noticeWithButtonNode, messageNode, message, computeAnywayButtonNode, text(DiffStrings.computeAnyway())]
}
