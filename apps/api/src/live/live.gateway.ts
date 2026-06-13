import { WebSocketGateway, WebSocketServer, OnGatewayInit } from '@nestjs/websockets';
import { Server } from 'socket.io';
import { Logger } from '@nestjs/common';

@WebSocketGateway({
  namespace: '/live',
  cors: {
    origin: ['http://localhost:5173'],
  },
})
export class LiveGateway implements OnGatewayInit {
  @WebSocketServer()
  server!: Server;

  private readonly logger = new Logger('LiveGateway');

  afterInit() {
    this.logger.log('Socket.IO /live gateway initialized');

    // Simulate a stream of new adjudicated claims for demo purposes
    setInterval(() => {
      if (this.server) {
        this.server.emit('claim:live', {
          claimNumber: 'LIVE-' + Math.floor(Math.random() * 900000),
          status: Math.random() > 0.12 ? 'APPROVED' : 'PENDED',
          planPaid: Math.round((60 + Math.random() * 420) * 100) / 100,
          memberPaid: Math.round((10 + Math.random() * 80) * 100) / 100,
          fraudScore: Math.round((4 + Math.random() * 35) * 10) / 10,
          memberName: ['Maria G.', 'James P.', 'Sofia R.', 'David C.'][Math.floor(Math.random() * 4)],
          drugName: ['Eliquis 5mg', 'Atorvastatin 40mg', 'Humira Pen', 'Lantus'][Math.floor(Math.random() * 4)],
          timestamp: new Date().toISOString(),
        });
      }
    }, 4200);
  }

  emitClaimAdjudicated(payload: any) {
    if (this.server) {
      this.server.emit('claim:adjudicated', { ...payload, timestamp: new Date().toISOString() });
    }
  }
}
