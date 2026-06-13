import 'reflect-metadata';
import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { IoAdapter } from '@nestjs/platform-socket.io';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);

  // Enable CORS for the React frontend
  app.enableCors({
    origin: ['http://localhost:5173'],
    credentials: true,
  });

  // WebSocket support via Socket.IO
  app.useWebSocketAdapter(new IoAdapter(app));

  const port = process.env.PORT || 4000;
  await app.listen(port);

  console.log(`🚀 AetherPBM API (NestJS) listening on http://localhost:${port}`);
  console.log(`   WebSocket namespace: /live`);
}
bootstrap();
