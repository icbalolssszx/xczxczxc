import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";

const faqs = [
  { q: "Are your products undetected?", a: "Yes. All StellaWare cheats use multi-layer protection and are actively maintained. We pause sales the moment a detection risk is identified." },
  { q: "How fast is delivery?", a: "Delivery happens after your crypto payment is manually confirmed by an admin — usually within minutes during business hours, and within a few hours otherwise." },
  { q: "What payment methods do you accept?", a: "We only accept cryptocurrency: BTC, ETH, LTC, SOL, USDT (TRC20), and XMR. No card payments, no PayPal." },
  { q: "Do you offer refunds?", a: "We do not offer refunds on activated products. If a product becomes unavailable before delivery, you'll receive store credit or a refund to your wallet." },
  { q: "How do I redeem my product?", a: "After payment confirmation, your product key and instructions are sent to the contact you provided at checkout (Discord, email, or Telegram)." },
  { q: "What if my payment doesn't confirm?", a: "Open a ticket in our Discord with your order number and TXID. An admin will review and manually confirm." },
];

export default function FAQ() {
  return (
    <div className="mx-auto max-w-3xl px-6 py-16">
      <div className="mb-10 text-center">
        <div className="text-xs uppercase tracking-widest text-primary-glow">Support</div>
        <h1 className="mt-2 font-heading text-4xl font-bold md:text-5xl">Frequently Asked Questions</h1>
      </div>
      <div className="rounded-2xl glass-strong p-2">
        <Accordion type="single" collapsible className="w-full">
          {faqs.map((f, i) => (
            <AccordionItem key={i} value={`q-${i}`} className="border-border">
              <AccordionTrigger className="px-4 text-left text-base hover:no-underline">{f.q}</AccordionTrigger>
              <AccordionContent className="px-4 text-muted-foreground">{f.a}</AccordionContent>
            </AccordionItem>
          ))}
        </Accordion>
      </div>
    </div>
  );
}
