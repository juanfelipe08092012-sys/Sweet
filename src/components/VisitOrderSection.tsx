import { useState } from 'react';
import {
  CheckCircle2,
  Clock,
  ExternalLink,
  Mail,
  MapPin,
  MessageCircle,
  Phone,
} from 'lucide-react';
import {
  buildWhatsAppUrl,
  formatPrice,
  getCartDetails,
  STORE_INFO,
  type CartItem,
  type OrderCustomer,
} from '../data/sweetDistrict';

interface VisitOrderSectionProps {
  cart: CartItem[];
  onClearCart: () => void;
}

interface SubmittedOrder {
  code: string;
  customer: OrderCustomer;
  summary: ReturnType<typeof getCartDetails>;
  whatsappUrl: string;
}

const INITIAL_FORM: OrderCustomer = {
  name: '',
  phone: '',
  deliveryType: 'recoger',
  address: '',
  schedule: '',
  notes: '',
};

export function VisitOrderSection({ cart, onClearCart }: VisitOrderSectionProps) {
  const [form, setForm] = useState<OrderCustomer>(INITIAL_FORM);
  const [error, setError] = useState<string>('');
  const [submitted, setSubmitted] = useState<SubmittedOrder | null>(null);

  const cartDetails = getCartDetails(cart);

  const handleField = <K extends keyof OrderCustomer>(key: K, value: OrderCustomer[K]) => {
    setForm((prev) => ({ ...prev, [key]: value }));
    if (error) setError('');
  };

  const validate = (): boolean => {
    if (!form.name.trim()) {
      setError('Por favor escribe tu nombre para identificar el pedido.');
      return false;
    }
    if (!form.phone.trim()) {
      setError('Necesitamos un teléfono o WhatsApp para confirmar tu horario.');
      return false;
    }
    if (form.deliveryType === 'domicilio' && !form.address.trim()) {
      setError('Indica la dirección de entrega para pedidos a domicilio.');
      return false;
    }
    return true;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;

    const code = `SD-${Math.floor(1000 + Math.random() * 9000)}`;
    const whatsappUrl = buildWhatsAppUrl(cart, form);
    setSubmitted({
      code,
      customer: { ...form },
      summary: cartDetails,
      whatsappUrl,
    });
    onClearCart();
  };

  const directWhatsAppUrl = buildWhatsAppUrl(cart, form);

  return (
    <section
      id="visitanos"
      className="scroll-mt-16 border-t border-[#D2CBBE] bg-[#F5F2EB] py-16 sm:py-20 lg:py-24"
      aria-labelledby="visitanos-heading"
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:gap-12">
          {/* Left column: Store info, hours, socials */}
          <div className="lg:col-span-5">
            <h2
              id="visitanos-heading"
              className="font-display text-3xl leading-tight text-[#153B96] text-balance sm:text-4xl"
            >
              Visítanos
            </h2>
            <p className="mt-3 text-base leading-relaxed text-[#4B556B]">
              Pasa por galletas recién salidas del horno o escríbenos para reservar cajas para
              reuniones, cumpleaños y eventos.
            </p>

            <div className="mt-8 space-y-6 border-t border-[#D2CBBE] pt-6">
              <div className="flex items-start gap-3">
                <MapPin className="mt-0.5 h-5 w-5 shrink-0 text-[#153B96]" aria-hidden="true" />
                <div>
                  <h3 className="text-sm font-semibold text-[#0E2356]">Dirección</h3>
                  <p className="mt-0.5 text-sm text-[#4B556B]">{STORE_INFO.addressLine1}</p>
                  {STORE_INFO.addressLine2 && (
                    <p className="text-sm text-[#4B556B]">{STORE_INFO.addressLine2}</p>
                  )}
                </div>
              </div>

              <div className="flex items-start gap-3">
                <Clock className="mt-0.5 h-5 w-5 shrink-0 text-[#153B96]" aria-hidden="true" />
                <div className="w-full">
                  <h3 className="text-sm font-semibold text-[#0E2356]">Horarios</h3>
                  <dl className="mt-1 space-y-1 text-sm">
                    {STORE_INFO.hours.map((entry) => (
                      <div key={entry.days} className="flex items-center justify-between gap-4">
                        <dt className="text-[#4B556B]">{entry.days}</dt>
                        <dd className="font-medium tabular-nums text-[#0E2356]">{entry.time}</dd>
                      </div>
                    ))}
                  </dl>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <Phone className="mt-0.5 h-5 w-5 shrink-0 text-[#153B96]" aria-hidden="true" />
                <div>
                  <h3 className="text-sm font-semibold text-[#0E2356]">WhatsApp y teléfono</h3>
                  <a
                    href={directWhatsAppUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="mt-0.5 inline-block text-sm font-medium tabular-nums text-[#153B96] hover:underline"
                  >
                    {STORE_INFO.phoneDisplay}
                  </a>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <Mail className="mt-0.5 h-5 w-5 shrink-0 text-[#153B96]" aria-hidden="true" />
                <div>
                  <h3 className="text-sm font-semibold text-[#0E2356]">Correo</h3>
                  <a
                    href={`mailto:${STORE_INFO.email}`}
                    className="mt-0.5 inline-block text-sm text-[#4B556B] hover:text-[#153B96] hover:underline"
                  >
                    {STORE_INFO.email}
                  </a>
                </div>
              </div>
            </div>

            <div className="mt-8 border-t border-[#D2CBBE] pt-6">
              <h3 className="text-sm font-semibold text-[#0E2356]">Redes sociales</h3>
              <div className="mt-3 flex flex-wrap items-center gap-5">
                {STORE_INFO.socials.map((social) => (
                  <a
                    key={social.label}
                    href={social.href}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1.5 text-sm font-medium text-[#153B96] transition-colors duration-150 hover:text-[#0F2D74] hover:underline"
                  >
                    <span>
                      {social.label} · {social.handle}
                    </span>
                    <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                  </a>
                ))}
              </div>
            </div>
          </div>

          {/* Right column: Working order form + WhatsApp direct action */}
          <div id="pedidos" className="scroll-mt-20 lg:col-span-7">
            <div className="rounded-xl border border-[#D2CBBE] bg-[#ECE8DE] p-6 sm:p-8">
              {submitted ? (
                <div className="py-4">
                  <div className="flex items-center gap-3 text-[#153B96]">
                    <CheckCircle2 className="h-7 w-7 shrink-0" aria-hidden="true" />
                    <div>
                      <p className="text-xs font-semibold uppercase tracking-wider text-[#4B556B]">
                        Solicitud registrada
                      </p>
                      <h3 className="font-display text-2xl text-[#153B96]">
                        Pedido {submitted.code}
                      </h3>
                    </div>
                  </div>

                  <p className="mt-4 text-sm leading-relaxed text-[#0E2356]">
                    Gracias, <strong>{submitted.customer.name}</strong>. Registramos tu solicitud
                    para{' '}
                    <strong>
                      {submitted.customer.deliveryType === 'domicilio'
                        ? 'envío a domicilio'
                        : 'recoger en tienda'}
                    </strong>
                    . Para agilizar la confirmación, puedes abrir el mensaje listo en WhatsApp.
                  </p>

                  {submitted.summary.rows.length > 0 && (
                    <div className="mt-5 border-y border-[#D2CBBE] py-4">
                      <ul className="space-y-1.5 text-sm">
                        {submitted.summary.rows.map((row) => (
                          <li
                            key={row.id}
                            className="flex items-start justify-between gap-4"
                          >
                            <div>
                              <span className="text-[#0E2356]">
                                {row.quantity}×{' '}
                                {row.customSummary ? 'Caja personalizada x6' : row.cookie.name}
                              </span>
                              {row.customSummary && (
                                <p className="text-xs text-[#4B556B]">{row.customSummary}</p>
                              )}
                            </div>
                            <span className="shrink-0 font-medium tabular-nums text-[#0E2356]">
                              {formatPrice(row.lineTotal)}
                            </span>
                          </li>
                        ))}
                      </ul>
                      <div className="mt-3 flex items-center justify-between border-t border-[#E4DED1] pt-3 text-base font-bold text-[#0E2356]">
                        <span>Total estimado</span>
                        <span className="tabular-nums">
                          {formatPrice(submitted.summary.subtotal)}
                        </span>
                      </div>
                    </div>
                  )}

                  <div className="mt-6 flex flex-wrap items-center gap-3">
                    <a
                      href={submitted.whatsappUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex min-h-[44px] items-center gap-2 rounded-lg bg-[#153B96] px-5 py-2.5 text-sm font-semibold text-[#F5F2EB] transition-colors duration-150 hover:bg-[#0F2D74]"
                    >
                      <MessageCircle className="h-4 w-4" aria-hidden="true" />
                      <span>Enviar resumen por WhatsApp</span>
                    </a>
                    <button
                      type="button"
                      onClick={() => {
                        setSubmitted(null);
                        setForm(INITIAL_FORM);
                      }}
                      className="inline-flex min-h-[44px] cursor-pointer items-center rounded-lg border border-[#D2CBBE] px-5 py-2.5 text-sm font-semibold text-[#0E2356] transition-colors duration-150 hover:bg-[#ECE8DE]"
                    >
                      Hacer otro pedido
                    </button>
                  </div>
                </div>
              ) : (
                <>
                  <h3 className="font-display text-2xl text-[#153B96]">Haz tu pedido</h3>
                  <p className="mt-1.5 text-sm text-[#4B556B]">
                    Completa tus datos para confirmar por formulario o envíalo directo por WhatsApp.
                  </p>

                  {cartDetails.rows.length > 0 && (
                    <div className="mt-5 rounded-lg border border-[#D2CBBE] bg-[#F5F2EB] p-4">
                      <div className="flex items-center justify-between gap-2 text-xs font-semibold uppercase tracking-wide text-[#4B556B]">
                        <span>Resumen actual ({cartDetails.totalCount} artículos)</span>
                        <span className="tabular-nums text-[#0E2356]">
                          {formatPrice(cartDetails.subtotal)}
                        </span>
                      </div>
                      <p className="mt-1.5 text-sm text-[#0E2356]">
                        {cartDetails.rows
                          .map((r) =>
                            r.customSummary
                              ? `${r.quantity}× Caja personalizada x6 (${r.customSummary})`
                              : `${r.quantity}× ${r.cookie.name}`
                          )
                          .join(' · ')}
                      </p>
                    </div>
                  )}

                  <form onSubmit={handleSubmit} noValidate className="mt-6 space-y-4">
                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                      <div>
                        <label
                          htmlFor="order-name"
                          className="block text-sm font-medium text-[#0E2356]"
                        >
                          Nombre completo
                        </label>
                        <input
                          id="order-name"
                          type="text"
                          value={form.name}
                          onChange={(e) => handleField('name', e.target.value)}
                          placeholder="Tu nombre"
                          className="mt-1.5 min-h-[44px] w-full rounded-lg border border-[#D2CBBE] bg-white px-3.5 text-sm text-[#0E2356] placeholder:text-[#7B8498] focus:border-[#153B96] focus:outline-none"
                        />
                      </div>

                      <div>
                        <label
                          htmlFor="order-phone"
                          className="block text-sm font-medium text-[#0E2356]"
                        >
                          Teléfono / WhatsApp
                        </label>
                        <input
                          id="order-phone"
                          type="tel"
                          value={form.phone}
                          onChange={(e) => handleField('phone', e.target.value)}
                          placeholder="55 0000 0000"
                          className="mt-1.5 min-h-[44px] w-full rounded-lg border border-[#D2CBBE] bg-white px-3.5 text-sm tabular-nums text-[#0E2356] placeholder:text-[#7B8498] focus:border-[#153B96] focus:outline-none"
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                      <div>
                        <span className="block text-sm font-medium text-[#0E2356]">
                          Tipo de entrega
                        </span>
                        <div className="mt-1.5 grid grid-cols-2 gap-1 rounded-lg bg-[#DDD9CE] p-1">
                          <button
                            type="button"
                            onClick={() => handleField('deliveryType', 'recoger')}
                            className={`min-h-[36px] cursor-pointer rounded-md px-3 text-sm font-medium transition-colors duration-150 ${
                              form.deliveryType === 'recoger'
                                ? 'bg-[#153B96] text-[#F5F2EB]'
                                : 'text-[#0E2356] hover:bg-[#F5F2EB]/70'
                            }`}
                          >
                            Recoger
                          </button>
                          <button
                            type="button"
                            onClick={() => handleField('deliveryType', 'domicilio')}
                            className={`min-h-[36px] cursor-pointer rounded-md px-3 text-sm font-medium transition-colors duration-150 ${
                              form.deliveryType === 'domicilio'
                                ? 'bg-[#153B96] text-[#F5F2EB]'
                                : 'text-[#0E2356] hover:bg-[#F5F2EB]/70'
                            }`}
                          >
                            Domicilio
                          </button>
                        </div>
                      </div>

                      <div>
                        <label
                          htmlFor="order-schedule"
                          className="block text-sm font-medium text-[#0E2356]"
                        >
                          Horario preferido (opcional)
                        </label>
                        <input
                          id="order-schedule"
                          type="text"
                          value={form.schedule}
                          onChange={(e) => handleField('schedule', e.target.value)}
                          placeholder="Ej. Hoy a las 17:00"
                          className="mt-1.5 min-h-[44px] w-full rounded-lg border border-[#D2CBBE] bg-white px-3.5 text-sm text-[#0E2356] placeholder:text-[#7B8498] focus:border-[#153B96] focus:outline-none"
                        />
                      </div>
                    </div>

                    {form.deliveryType === 'domicilio' && (
                      <div>
                        <label
                          htmlFor="order-address"
                          className="block text-sm font-medium text-[#0E2356]"
                        >
                          Dirección de entrega
                        </label>
                        <input
                          id="order-address"
                          type="text"
                          value={form.address}
                          onChange={(e) => handleField('address', e.target.value)}
                          placeholder="Calle, número, colonia y referencias"
                          className="mt-1.5 min-h-[44px] w-full rounded-lg border border-[#D2CBBE] bg-white px-3.5 text-sm text-[#0E2356] placeholder:text-[#7B8498] focus:border-[#153B96] focus:outline-none"
                        />
                      </div>
                    )}

                    <div>
                      <label
                        htmlFor="order-notes"
                        className="block text-sm font-medium text-[#0E2356]"
                      >
                        Notas o sabores adicionales
                      </label>
                      <textarea
                        id="order-notes"
                        rows={3}
                        value={form.notes}
                        onChange={(e) => handleField('notes', e.target.value)}
                        placeholder="Indica alergias, mensaje para regalo o sabores si aún no elegiste en el menú"
                        className="mt-1.5 w-full rounded-lg border border-[#D2CBBE] bg-white px-3.5 py-2.5 text-sm text-[#0E2356] placeholder:text-[#7B8498] focus:border-[#153B96] focus:outline-none"
                      />
                    </div>

                    {error && (
                      <p
                        role="alert"
                        className="rounded-lg border border-red-300 bg-red-50 px-3.5 py-2.5 text-sm font-medium text-red-800"
                      >
                        {error}
                      </p>
                    )}

                    <div className="flex flex-wrap items-center gap-3 pt-2">
                      <button
                        type="submit"
                        className="inline-flex min-h-[44px] cursor-pointer items-center justify-center rounded-lg bg-[#153B96] px-6 py-2.5 text-sm font-semibold text-[#F5F2EB] transition-colors duration-150 hover:bg-[#0F2D74]"
                      >
                        Confirmar pedido
                      </button>

                      <a
                        href={directWhatsAppUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex min-h-[44px] items-center gap-2 rounded-lg border border-[#153B96] bg-transparent px-5 py-2.5 text-sm font-semibold text-[#153B96] transition-colors duration-150 hover:bg-[#153B96]/10"
                      >
                        <MessageCircle className="h-4 w-4" aria-hidden="true" />
                        <span>Pedir por WhatsApp</span>
                      </a>
                    </div>
                  </form>
                </>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
