interface HIDDevice extends EventTarget {
  opened: boolean
  productId: number
  productName?: string
  vendorId: number
  open: () => Promise<void>
  close: () => Promise<void>
  addEventListener: (type: 'inputreport', listener: (event: HIDInputReportEvent) => void, options?: AddEventListenerOptions | boolean) => void
  sendReport: (reportId: number, data: BufferSource) => Promise<void>
}

interface HID extends EventTarget {
  requestDevice: (options: { filters: Array<{ vendorId?: number, productId?: number }> }) => Promise<HIDDevice[]>
  getDevices: () => Promise<HIDDevice[]>
}

interface HIDInputReportEvent extends Event {
  reportId: number
  data: DataView
  device: HIDDevice
}

interface Navigator {
  hid: HID
}
