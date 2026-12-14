import BasePage from './base-page';

/** صفحة تفاصيل الطلب: تأكيد إعادة الطلب وإلغائه */
class Order extends BasePage {
    onReady() {
        document.querySelector('#btn-reorder')?.addEventListener('click', ({currentTarget: btn}) => {
            btn.load()
                .then(() => salla.order.createCartFromOrder())
                .finally(() => {
                    btn.stop();
                    document.querySelector('#reorder-modal')?.close();
                });
        });

        document.querySelector('#confirm-cancel')?.addEventListener('click', ({currentTarget: btn}) => {
            btn.load()
                .then(() => salla.order.cancel())
                .then(() => window.location.reload())
                .catch(() => {
                    btn.stop();
                    document.querySelector('#modal-order-cancel')?.close();
                });
        });
    }
}

Order.initiateWhenReady(['customer.orders.single']);
