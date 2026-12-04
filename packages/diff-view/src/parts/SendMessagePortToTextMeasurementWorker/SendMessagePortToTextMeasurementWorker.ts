import { RendererWorker } from '@lvce-editor/rpc-registry'

export const sendMessagePortToTextMeasurementWorker = async (port: MessagePort): Promise<void> => {
  await RendererWorker.sendMessagePortToTextMeasurementWorker(port)
}
