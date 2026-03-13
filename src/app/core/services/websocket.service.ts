import { Injectable, OnDestroy } from '@angular/core';
import { Client, Message } from '@stomp/stompjs';
import SockJS from 'sockjs-client';
import { Subject, Observable } from 'rxjs';
import { environment } from '../../../environments/environment';

@Injectable({
  providedIn: 'root'
})
export class WebsocketService implements OnDestroy {
  private rxStomp!: Client;
  private productUpdates: Subject<any> = new Subject<any>();
  private categoryUpdates: Subject<any> = new Subject<any>();
  private orderUpdates: Subject<any> = new Subject<any>();

  public productUpdates$: Observable<any> = this.productUpdates.asObservable();
  public categoryUpdates$: Observable<any> = this.categoryUpdates.asObservable();
  public orderUpdates$: Observable<any> = this.orderUpdates.asObservable();

  constructor() {
    this.connect();
  }

  connect() {
    // Trích xuất wsUrl từ apiUrl của môi trường.
    // Ví dụ môi trường có apiUrl = http://localhost:8386, thì wsUrl sẽ là ws://localhost:8386/ws
    let wsUrl = environment.apiUrl.replace(/^http/, 'ws') + '/ws';

    this.rxStomp = new Client({
      brokerURL: wsUrl,
      reconnectDelay: 5000,
      heartbeatIncoming: 4000,
      heartbeatOutgoing: 4000,
      // Fallback xài SockJS nếu brokerURL không hoạt động (được hỗ trợ bởi Spring Boot withSockJS)
      webSocketFactory: () => {
         return new SockJS(environment.apiUrl + '/ws');
      },
      onConnect: () => {
        console.log('[WebSocket] Đã kết nối STOMP thành công tới', wsUrl);

        // Đăng ký nhận thông báo thay đổi Sản phẩm
        this.rxStomp.subscribe('/topic/products', (message: Message) => {
          console.log('[WebSocket] Nhận bản tin thay đổi Product:', message.body);
          this.productUpdates.next(message.body);
        });

        // Đăng ký nhận thông báo thay đổi Danh mục
        this.rxStomp.subscribe('/topic/categories', (message: Message) => {
          console.log('[WebSocket] Nhận bản tin thay đổi Category:', message.body);
          this.categoryUpdates.next(message.body);
        });

        // Đăng ký nhận thông báo khi có Đơn hàng mới (dùng cho Thu ngân)
        this.rxStomp.subscribe('/topic/orders', (message: Message) => {
          console.log('[WebSocket] Nhận bản tin thay đổi Order:', message.body);
          this.orderUpdates.next(message.body);
        });
      },
      onStompError: (frame) => {
        console.error('[WebSocket] Lỗi STOMP: ' + frame.headers['message']);
        console.error('Nội dung lỗi chi tiết: ' + frame.body);
      },
      onWebSocketError: (error) => {
        console.error('[WebSocket] Lỗi kết nối vật lý:', error);
      }
    });

    this.rxStomp.activate();
  }

  ngOnDestroy() {
    if (this.rxStomp) {
      this.rxStomp.deactivate();
    }
    this.productUpdates.complete();
    this.categoryUpdates.complete();
    this.orderUpdates.complete();
  }
}
