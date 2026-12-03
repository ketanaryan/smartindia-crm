import { EventEmitter } from 'events';

export type RealtimeEvent =
  | {
      type: 'chat.message';
      isClientVisible: boolean;
      projectId?: string;
      message: {
        id: string;
        channel: 'internal' | 'client';
        projectId?: string;
        senderName: string;
        senderAvatar?: string | null;
        senderRole: string;
        content: string;
        timestamp: string;
        attachment?: {
          name: string;
          size: string;
          type: 'pdf' | 'image' | 'code';
          url: string;
        };
      };
    }
  | {
      type: 'whatsapp.message';
      leadId: string;
      direction: 'IN' | 'OUT';
    };

const globalForRealtime = globalThis as unknown as {
  __crmRealtimeBus?: EventEmitter;
};

const bus = globalForRealtime.__crmRealtimeBus || new EventEmitter();
bus.setMaxListeners(200);
if (!globalForRealtime.__crmRealtimeBus) {
  globalForRealtime.__crmRealtimeBus = bus;
}

export function emitRealtimeEvent(event: RealtimeEvent) {
  bus.emit('crm-event', event);
}

export function subscribeRealtimeEvents(listener: (event: RealtimeEvent) => void): () => void {
  bus.on('crm-event', listener);
  return () => {
    bus.off('crm-event', listener);
  };
}
