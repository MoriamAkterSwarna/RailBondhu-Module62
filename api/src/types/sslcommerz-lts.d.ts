declare module "sslcommerz-lts" {
  export interface SslCommerzInitData {
    total_amount: number;
    currency: string;
    tran_id: string;
    success_url: string;
    fail_url: string;
    cancel_url: string;
    ipn_url: string;
    shipping_method: string;
    product_name: string;
    product_category: string;
    product_profile: string;
    cus_name: string;
    cus_email: string;
    cus_add1: string;
    cus_city: string;
    cus_postcode: string;
    cus_country: string;
    cus_phone: string;
  }

  export interface SslCommerzInitResponse {
    GatewayPageURL?: string;
    failedreason?: string;
    status?: string;
  }

  export interface SslCommerzValidationResponse {
    status?: string;
    tran_id?: string;
    val_id?: string;
    currency_amount?: string | number;
    currency_type?: string;
    card_type?: string;
    bank_tran_id?: string;
  }

  export default class SSLCommerzPayment {
    constructor(store_id: string, store_passwd: string, is_live?: boolean);
    init(data: SslCommerzInitData): Promise<SslCommerzInitResponse>;
    validate(data: { val_id: string }): Promise<SslCommerzValidationResponse>;
  }
}
