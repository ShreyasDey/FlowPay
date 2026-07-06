import React, { useState, useEffect } from "react";
import {
  Check, ChevronRight, ChevronLeft, Globe, ShieldCheck, Link2, AlertTriangle,
  Clock, Copy, CreditCard, FileText, TrendingUp, Wallet, Landmark, Smartphone,
  BadgeCheck, RefreshCw, Download, Bell, ArrowRight, Fingerprint, FolderOpen
} from "lucide-react";

const FONT_IMPORT = `@import url('https://fonts.googleapis.com/css2?family=Fraunces:opsz,wght@9..144,500;9..144,600;9..144,700&family=Inter:wght@400;500;600;700&family=IBM+Plex+Mono:wght@500&display=swap');`;

const journey = [
  { key: "signup", label: "Sign Up" },
  { key: "otp", label: "Verify" },
  { key: "kyc", label: "KYC" },
  { key: "work", label: "Work & GST" },
  { key: "bank", label: "Bank Link" },
  { key: "account", label: "Account Issued" },
  { key: "dashboard", label: "Dashboard" },
  { key: "payment", label: "Payment Received" },
  { key: "compliance", label: "Compliance" },
  { key: "client", label: "Client Portal" },
];

function Chip({ active, children, onClick }) {
  return (
    <button
      onClick={onClick}
      className={
        "px-3 py-1.5 rounded-full text-sm font-medium border transition-colors " +
        (active
          ? "bg-teal-700 border-teal-700 text-white"
          : "bg-white border-slate-200 text-slate-600 hover:border-teal-600")
      }
    >
      {children}
    </button>
  );
}

function StatusBar() {
  return (
    <div className="flex items-center justify-between px-5 pt-3 pb-1 text-[11px] font-medium text-slate-500" style={{ fontFamily: "Inter" }}>
      <span>9:41</span>
      <span className="flex items-center gap-1">
        <span className="w-3 h-3 rounded-full bg-slate-300" />
        FlowPay
      </span>
    </div>
  );
}

function ScreenShell({ title, subtitle, children }) {
  return (
    <div className="px-6 pt-4 pb-6 h-full flex flex-col" style={{ fontFamily: "Inter" }}>
      {title && (
        <div className="mb-5">
          <h2 className="text-xl font-semibold text-slate-900" style={{ fontFamily: "Fraunces" }}>{title}</h2>
          {subtitle && <p className="text-sm text-slate-500 mt-1 leading-snug">{subtitle}</p>}
        </div>
      )}
      <div className="flex-1 flex flex-col">{children}</div>
    </div>
  );
}

function PrimaryButton({ children, onClick, disabled, icon: Icon }) {
  return (
    <button
      onClick={onClick}
      disabled={disabled}
      className={
        "w-full py-3 rounded-xl font-semibold text-sm flex items-center justify-center gap-2 transition-colors " +
        (disabled
          ? "bg-slate-100 text-slate-400 cursor-not-allowed"
          : "bg-teal-700 text-white hover:bg-teal-800")
      }
    >
      {children}
      {Icon && <Icon size={16} />}
    </button>
  );
}

function FieldLabel({ children }) {
  return <label className="text-xs font-semibold text-slate-500 uppercase tracking-wide mb-1.5 block">{children}</label>;
}

function TextInput(props) {
  return (
    <input
      {...props}
      className="w-full px-3.5 py-2.5 rounded-lg border border-slate-200 text-sm text-slate-800 focus:outline-none focus:ring-2 focus:ring-teal-600 focus:border-teal-600 placeholder:text-slate-350"
    />
  );
}

// ---------- Radial LUT gauge (signature element) ----------
function LutGauge({ daysLeft, totalWindow = 90 }) {
  const pct = Math.max(0, Math.min(1, daysLeft / totalWindow));
  const urgent = daysLeft <= 30;
  const critical = daysLeft <= 7;
  const color = critical ? "#dc2626" : urgent ? "#d97706" : "#0f766e";
  const r = 46;
  const c = 2 * Math.PI * r;
  const dash = c * (1 - pct);
  return (
    <div className="flex items-center gap-4">
      <svg width="112" height="112" viewBox="0 0 112 112">
        <circle cx="56" cy="56" r={r} fill="none" stroke="#e2e8f0" strokeWidth="10" />
        <circle
          cx="56" cy="56" r={r} fill="none" stroke={color} strokeWidth="10"
          strokeDasharray={c} strokeDashoffset={dash} strokeLinecap="round"
          transform="rotate(-90 56 56)" style={{ transition: "stroke-dashoffset 700ms ease" }}
        />
        <text x="56" y="52" textAnchor="middle" fontSize="22" fontWeight="700" fill="#0f172a" fontFamily="Fraunces">{daysLeft}</text>
        <text x="56" y="68" textAnchor="middle" fontSize="9" fill="#64748b" fontFamily="Inter">days left</text>
      </svg>
      <div>
        <div className="flex items-center gap-1.5 text-sm font-semibold" style={{ color }}>
          <AlertTriangle size={15} /> LUT renewal {critical ? "critical" : urgent ? "due soon" : "on track"}
        </div>
        <p className="text-xs text-slate-500 mt-1 max-w-[160px] leading-snug">
          No valid LUT → IGST charged upfront on your next export payment.
        </p>
        <button className="text-xs font-semibold text-teal-700 mt-1.5 flex items-center gap-1">
          Renew on GST portal <ArrowRight size={11} />
        </button>
      </div>
    </div>
  );
}

export default function FlowPayPrototype() {
  const [step, setStep] = useState(0);
  const [phone, setPhone] = useState("");
  const [otp, setOtp] = useState(["", "", "", "", "", ""]);
  const [pan, setPan] = useState("");
  const [aadhaarLinked, setAadhaarLinked] = useState(false);
  const [category, setCategory] = useState("Software");
  const [gstRegistered, setGstRegistered] = useState(null);
  const [bankVerifying, setBankVerifying] = useState(false);
  const [bankVerified, setBankVerified] = useState(false);
  const [accNo, setAccNo] = useState("");
  const [ifsc, setIfsc] = useState("");
  const [paymentPhase, setPaymentPhase] = useState("idle"); // idle -> locking -> done
  const [invoiceAmt, setInvoiceAmt] = useState("850");
  const [linkGenerated, setLinkGenerated] = useState(false);
  const [clientView, setClientView] = useState(false);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (bankVerifying) {
      const t = setTimeout(() => { setBankVerifying(false); setBankVerified(true); }, 1400);
      return () => clearTimeout(t);
    }
  }, [bankVerifying]);

  useEffect(() => {
    if (paymentPhase === "locking") {
      const t = setTimeout(() => setPaymentPhase("done"), 1300);
      return () => clearTimeout(t);
    }
  }, [paymentPhase]);

  const canAdvance = () => {
    if (step === 0) return phone.length === 10;
    if (step === 1) return otp.every((d) => d !== "");
    if (step === 2) return pan.length >= 6 && aadhaarLinked;
    if (step === 3) return gstRegistered !== null;
    if (step === 4) return bankVerified;
    return true;
  };

  const goTo = (i) => setStep(i);
  const next = () => setStep((s) => Math.min(s + 1, journey.length - 1));
  const back = () => setStep((s) => Math.max(s - 1, 0));

  return (
    <div className="w-full min-h-[780px] bg-slate-50 flex flex-col lg:flex-row gap-6 p-5" style={{ fontFamily: "Inter" }}>
      <style>{FONT_IMPORT}</style>

      {/* Left rail: journey */}
      <div className="lg:w-56 flex-shrink-0">
        <div className="flex items-center gap-2 mb-1">
          <div className="w-7 h-7 rounded-lg bg-slate-900 flex items-center justify-center">
            <Wallet size={14} className="text-teal-400" />
          </div>
          <span className="text-lg font-semibold text-slate-900" style={{ fontFamily: "Fraunces" }}>FlowPay</span>
        </div>
        <p className="text-xs text-slate-400 mb-5 pl-9">MVP walkthrough</p>
        <div className="space-y-0.5">
          {journey.map((j, i) => (
            <button
              key={j.key}
              onClick={() => goTo(i)}
              className={
                "w-full text-left px-3 py-2 rounded-lg text-sm flex items-center gap-2.5 transition-colors " +
                (i === step ? "bg-teal-700 text-white font-medium" : "text-slate-500 hover:bg-slate-100")
              }
            >
              <span className={
                "w-5 h-5 rounded-full text-[10px] flex items-center justify-center flex-shrink-0 font-semibold " +
                (i === step ? "bg-white text-teal-700" : i < step ? "bg-teal-100 text-teal-700" : "bg-slate-200 text-slate-500")
              }>
                {i < step ? <Check size={11} /> : i + 1}
              </span>
              {j.label}
            </button>
          ))}
        </div>
        <div className="mt-6 p-3 rounded-lg bg-slate-100 border border-slate-200">
          <p className="text-[11px] text-slate-500 leading-relaxed">
            Interactive prototype built for the Week 4 capstone — mocked backend, real product flows from the FlowPay PRD.
          </p>
        </div>
      </div>

      {/* Phone frame */}
      <div className="flex justify-center flex-shrink-0">
        <div className="w-[380px] h-[720px] bg-white rounded-[2rem] shadow-xl border border-slate-200 overflow-hidden flex flex-col">
          <StatusBar />
          <div className="flex-1 overflow-y-auto">

            {/* 0. Sign up */}
            {step === 0 && (
              <ScreenShell title="Get paid like you're not the problem." subtitle="Foreign payments, GST, LUT, and tax — one login.">
                <div className="mt-4">
                  <FieldLabel>Mobile number</FieldLabel>
                  <div className="flex gap-2">
                    <span className="px-3 py-2.5 rounded-lg bg-slate-100 text-sm text-slate-500 font-medium">+91</span>
                    <TextInput value={phone} onChange={(e) => setPhone(e.target.value.replace(/\D/g, "").slice(0, 10))} placeholder="98765 43210" />
                  </div>
                </div>
                <div className="mt-auto">
                  <PrimaryButton disabled={!canAdvance()} onClick={next} icon={ArrowRight}>Send OTP</PrimaryButton>
                  <p className="text-[11px] text-slate-400 text-center mt-3">By continuing you agree to FlowPay's Terms & RBI KYC guidelines</p>
                </div>
              </ScreenShell>
            )}

            {/* 1. OTP */}
            {step === 1 && (
              <ScreenShell title="Verify your number" subtitle={`Code sent to +91 ${phone || "98765 43210"}`}>
                <div className="flex gap-2 justify-between mt-2">
                  {otp.map((d, i) => (
                    <input
                      key={i}
                      value={d}
                      maxLength={1}
                      onChange={(e) => {
                        const v = e.target.value.replace(/\D/g, "");
                        const next2 = [...otp]; next2[i] = v; setOtp(next2);
                      }}
                      className="w-10 h-12 text-center text-lg font-semibold border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-600"
                    />
                  ))}
                </div>
                <button className="text-xs font-semibold text-teal-700 mt-4">Resend code in 0:24</button>
                <div className="mt-auto">
                  <PrimaryButton disabled={!canAdvance()} onClick={next} icon={ArrowRight}>Verify</PrimaryButton>
                </div>
              </ScreenShell>
            )}

            {/* 2. KYC */}
            {step === 2 && (
              <ScreenShell title="Quick KYC" subtitle="Two steps. No paperwork, no CA needed.">
                <div className="space-y-4">
                  <div>
                    <FieldLabel>PAN number</FieldLabel>
                    <TextInput value={pan} onChange={(e) => setPan(e.target.value.toUpperCase().slice(0, 10))} placeholder="ABCDE1234F" />
                  </div>
                  <button
                    onClick={() => setAadhaarLinked(true)}
                    className={
                      "w-full p-3.5 rounded-xl border flex items-center gap-3 text-left transition-colors " +
                      (aadhaarLinked ? "border-teal-600 bg-teal-50" : "border-slate-200 hover:border-slate-300")
                    }
                  >
                    <Fingerprint size={20} className={aadhaarLinked ? "text-teal-700" : "text-slate-400"} />
                    <div className="flex-1">
                      <p className="text-sm font-medium text-slate-800">Verify via DigiLocker</p>
                      <p className="text-xs text-slate-500">Auto-fills name, DOB & address</p>
                    </div>
                    {aadhaarLinked && <Check size={16} className="text-teal-700" />}
                  </button>
                </div>
                <div className="mt-auto">
                  <div className="h-1 bg-slate-100 rounded-full mb-4 overflow-hidden">
                    <div className="h-full bg-teal-700 rounded-full transition-all" style={{ width: aadhaarLinked && pan.length >= 6 ? "100%" : "50%" }} />
                  </div>
                  <PrimaryButton disabled={!canAdvance()} onClick={next} icon={ArrowRight}>Continue</PrimaryButton>
                </div>
              </ScreenShell>
            )}

            {/* 3. Work profile & GST */}
            {step === 3 && (
              <ScreenShell title="Your work & GST status" subtitle="This sets your RBI purpose code automatically.">
                <div>
                  <FieldLabel>What do you do?</FieldLabel>
                  <div className="flex flex-wrap gap-2">
                    {["Software", "Design", "Consulting", "Content", "Other"].map((c) => (
                      <Chip key={c} active={category === c} onClick={() => setCategory(c)}>{c}</Chip>
                    ))}
                  </div>
                </div>
                <div className="mt-6">
                  <FieldLabel>GST registration</FieldLabel>
                  <div className="space-y-2">
                    <button onClick={() => setGstRegistered(true)} className={"w-full p-3 rounded-lg border text-left text-sm " + (gstRegistered === true ? "border-teal-600 bg-teal-50 font-medium text-teal-800" : "border-slate-200 text-slate-600")}>I'm GST registered</button>
                    <button onClick={() => setGstRegistered(false)} className={"w-full p-3 rounded-lg border text-left text-sm " + (gstRegistered === false ? "border-teal-600 bg-teal-50 font-medium text-teal-800" : "border-slate-200 text-slate-600")}>Not registered yet</button>
                  </div>
                  {gstRegistered === false && (
                    <p className="text-xs text-amber-700 bg-amber-50 border border-amber-200 rounded-lg p-2.5 mt-3 leading-snug">
                      We'll track your earnings and alert you at 80% of the ₹20L threshold — no surprise backdated liability.
                    </p>
                  )}
                </div>
                <div className="mt-auto">
                  <PrimaryButton disabled={!canAdvance()} onClick={next} icon={ArrowRight}>Continue</PrimaryButton>
                </div>
              </ScreenShell>
            )}

            {/* 4. Bank link */}
            {step === 4 && (
              <ScreenShell title="Link your payout account" subtitle="Where your INR lands after every conversion.">
                <div className="space-y-4">
                  <div>
                    <FieldLabel>Account number</FieldLabel>
                    <TextInput value={accNo} onChange={(e) => setAccNo(e.target.value.replace(/\D/g, "").slice(0, 14))} placeholder="000123456789" />
                  </div>
                  <div>
                    <FieldLabel>IFSC code</FieldLabel>
                    <TextInput value={ifsc} onChange={(e) => setIfsc(e.target.value.toUpperCase().slice(0, 11))} placeholder="HDFC0001234" />
                  </div>
                </div>
                {bankVerified && (
                  <div className="mt-4 flex items-center gap-2 text-sm text-teal-700 font-medium bg-teal-50 border border-teal-200 rounded-lg p-2.5">
                    <Check size={16} /> Verified via penny drop
                  </div>
                )}
                <div className="mt-auto">
                  {!bankVerified ? (
                    <PrimaryButton
                      disabled={accNo.length < 6 || ifsc.length < 11 || bankVerifying}
                      onClick={() => setBankVerifying(true)}
                      icon={bankVerifying ? RefreshCw : ArrowRight}
                    >
                      {bankVerifying ? "Verifying..." : "Verify account"}
                    </PrimaryButton>
                  ) : (
                    <PrimaryButton onClick={next} icon={ArrowRight}>Continue</PrimaryButton>
                  )}
                </div>
              </ScreenShell>
            )}

            {/* 5. Virtual account issued */}
            {step === 5 && (
              <ScreenShell title="Your foreign accounts are live" subtitle="Share these with clients today.">
                <div className="space-y-3">
                  {[
                    { cur: "USD", num: "8842 0091 2231", route: "SWIFT: FLOWUS33" },
                    { cur: "EUR", num: "DE44 5001 0517 0004", route: "IBAN · SEPA" },
                    { cur: "GBP", num: "GB33 FLOW 0405 15", route: "Sort code 04-05-15" },
                  ].map((a) => (
                    <div key={a.cur} className="p-3.5 rounded-xl border border-slate-200 flex items-center justify-between">
                      <div>
                        <p className="text-xs font-semibold text-teal-700">{a.cur} account</p>
                        <p className="text-sm font-medium text-slate-800 mt-0.5" style={{ fontFamily: "IBM Plex Mono" }}>{a.num}</p>
                        <p className="text-[11px] text-slate-400 mt-0.5">{a.route}</p>
                      </div>
                      <Copy size={15} className="text-slate-400" />
                    </div>
                  ))}
                </div>
                <div className="mt-auto">
                  <PrimaryButton onClick={next} icon={ArrowRight}>Go to dashboard</PrimaryButton>
                </div>
              </ScreenShell>
            )}

            {/* 6. Dashboard */}
            {step === 6 && (
              <ScreenShell title="Good morning, Arjun" subtitle="Here's where things stand.">
                <div className="grid grid-cols-2 gap-3 mb-4">
                  <div className="p-3.5 rounded-xl bg-slate-900 text-white">
                    <p className="text-[11px] text-slate-300">Earnings (MTD)</p>
                    <p className="text-xl font-semibold mt-1" style={{ fontFamily: "Fraunces" }}>₹1,84,200</p>
                  </div>
                  <div className="p-3.5 rounded-xl bg-teal-50 border border-teal-100">
                    <p className="text-[11px] text-teal-700">Pending</p>
                    <p className="text-xl font-semibold mt-1 text-teal-800" style={{ fontFamily: "Fraunces" }}>$1,200</p>
                  </div>
                </div>
                <div className="p-3 rounded-xl border border-amber-200 bg-amber-50 flex items-center gap-2.5 mb-4">
                  <AlertTriangle size={16} className="text-amber-600 flex-shrink-0" />
                  <p className="text-xs text-amber-800 leading-snug">LUT renewal due in <b>12 days</b> — renew to avoid IGST on your next export.</p>
                </div>
                <p className="text-xs font-semibold text-slate-400 uppercase tracking-wide mb-2">Quick actions</p>
                <div className="space-y-2">
                  <button onClick={() => { setStep(7); setPaymentPhase("locking"); }} className="w-full p-3 rounded-lg border border-slate-200 flex items-center gap-3 hover:border-teal-600 text-left">
                    <CreditCard size={16} className="text-teal-700" />
                    <span className="text-sm font-medium text-slate-700 flex-1">Simulate incoming payment</span>
                    <ChevronRight size={15} className="text-slate-300" />
                  </button>
                  <button onClick={() => setStep(8)} className="w-full p-3 rounded-lg border border-slate-200 flex items-center gap-3 hover:border-teal-600 text-left">
                    <ShieldCheck size={16} className="text-teal-700" />
                    <span className="text-sm font-medium text-slate-700 flex-1">Open compliance autopilot</span>
                    <ChevronRight size={15} className="text-slate-300" />
                  </button>
                  <button onClick={() => setStep(9)} className="w-full p-3 rounded-lg border border-slate-200 flex items-center gap-3 hover:border-teal-600 text-left">
                    <Link2 size={16} className="text-teal-700" />
                    <span className="text-sm font-medium text-slate-700 flex-1">Send a client payment link</span>
                    <ChevronRight size={15} className="text-slate-300" />
                  </button>
                </div>
              </ScreenShell>
            )}

            {/* 7. Payment received */}
            {step === 7 && (
              <ScreenShell title="Incoming payment" subtitle="From Nova Labs Inc. · Invoice #FP-1042">
                {paymentPhase !== "done" ? (
                  <div className="flex-1 flex flex-col items-center justify-center gap-3">
                    <RefreshCw size={22} className="text-teal-700 animate-spin" />
                    <p className="text-sm text-slate-500">Locking interbank FX rate…</p>
                  </div>
                ) : (
                  <div>
                    <div className="text-center py-4">
                      <p className="text-xs text-slate-400">Credited to your account</p>
                      <p className="text-3xl font-semibold text-slate-900 mt-1" style={{ fontFamily: "Fraunces" }}>₹1,00,860</p>
                      <p className="text-xs text-slate-400 mt-1">$1,200.00 · rate 84.05 · 0% markup</p>
                    </div>
                    <div className="space-y-2 mt-2">
                      <div className="flex items-center justify-between p-2.5 rounded-lg bg-slate-50 text-sm">
                        <span className="text-slate-500">Purpose code</span>
                        <span className="font-medium text-slate-700" style={{ fontFamily: "IBM Plex Mono" }}>P0802 · Software</span>
                      </div>
                      <div className="flex items-center justify-between p-2.5 rounded-lg bg-teal-50 text-sm">
                        <span className="text-teal-800 flex items-center gap-1.5"><FileText size={14} /> FIRA generated</span>
                        <Check size={15} className="text-teal-700" />
                      </div>
                      <div className="flex items-center justify-between p-2.5 rounded-lg bg-teal-50 text-sm">
                        <span className="text-teal-800 flex items-center gap-1.5"><BadgeCheck size={14} /> e-BRC filed via EDPMS</span>
                        <Check size={15} className="text-teal-700" />
                      </div>
                    </div>
                  </div>
                )}
                <div className="mt-auto">
                  <PrimaryButton onClick={() => setStep(6)}>Back to dashboard</PrimaryButton>
                </div>
              </ScreenShell>
            )}

            {/* 8. Compliance dashboard */}
            {step === 8 && (
              <ScreenShell title="Compliance autopilot" subtitle="Everything Skydo leaves on your plate — automated.">
                <div className="p-3.5 rounded-xl border border-slate-200 mb-3">
                  <LutGauge daysLeft={12} />
                </div>

                <div className="p-3.5 rounded-xl border border-slate-200 mb-3">
                  <div className="flex items-center justify-between mb-2">
                    <p className="text-sm font-semibold text-slate-800 flex items-center gap-1.5"><TrendingUp size={14} className="text-teal-700" /> Advance tax · Q2</p>
                    <span className="text-[11px] text-slate-400">Due 15 Sep</span>
                  </div>
                  <div className="flex justify-between text-xs text-slate-500 mb-1"><span>Taxable income</span><span className="font-medium text-slate-700">₹5.4L</span></div>
                  <div className="flex justify-between text-xs text-slate-500 mb-1"><span>Slab</span><span className="font-medium text-slate-700">20%</span></div>
                  <div className="flex justify-between text-sm mt-1 pt-1 border-t border-slate-100"><span className="font-medium text-slate-700">Tax due</span><span className="font-semibold text-teal-700">₹27,400</span></div>
                </div>

                <div className="p-3.5 rounded-xl border border-slate-200 mb-3">
                  <p className="text-sm font-semibold text-slate-800 mb-2">GST registration threshold</p>
                  <div className="h-2 bg-slate-100 rounded-full overflow-hidden mb-1.5">
                    <div className="h-full bg-amber-500 rounded-full" style={{ width: "80%" }} />
                  </div>
                  <p className="text-[11px] text-slate-500">₹16.0L of ₹20L · alert fires again at ₹19L</p>
                </div>

                <button className="w-full p-3 rounded-lg border border-slate-200 flex items-center gap-3 hover:border-teal-600 text-left">
                  <FolderOpen size={16} className="text-teal-700" />
                  <span className="text-sm font-medium text-slate-700 flex-1">Document vault · 14 files</span>
                  <Download size={14} className="text-slate-300" />
                </button>

                <div className="mt-auto pt-3">
                  <PrimaryButton onClick={() => setStep(6)}>Back to dashboard</PrimaryButton>
                </div>
              </ScreenShell>
            )}

            {/* 9. Client portal */}
            {step === 9 && !clientView && (
              <ScreenShell title="Get paid by your client" subtitle="No bank details to share. No SWIFT confusion.">
                <div>
                  <FieldLabel>Invoice amount (USD)</FieldLabel>
                  <TextInput value={invoiceAmt} onChange={(e) => { setInvoiceAmt(e.target.value.replace(/\D/g, "")); setLinkGenerated(false); }} placeholder="850" />
                </div>
                {!linkGenerated ? (
                  <div className="mt-4">
                    <PrimaryButton onClick={() => setLinkGenerated(true)} icon={Link2}>Generate payment link</PrimaryButton>
                  </div>
                ) : (
                  <div className="mt-4 p-3 rounded-lg bg-slate-50 border border-slate-200 flex items-center gap-2">
                    <span className="text-xs text-slate-600 flex-1 truncate" style={{ fontFamily: "IBM Plex Mono" }}>pay.flowpay.in/fp-{invoiceAmt}xz</span>
                    <button onClick={() => { setCopied(true); setTimeout(() => setCopied(false), 1200); }} className="text-teal-700">
                      {copied ? <Check size={15} /> : <Copy size={15} />}
                    </button>
                  </div>
                )}
                {linkGenerated && (
                  <button onClick={() => setClientView(true)} className="mt-4 text-sm font-semibold text-teal-700 flex items-center gap-1.5">
                    Preview what your client sees <ArrowRight size={14} />
                  </button>
                )}
                <div className="mt-auto">
                  <PrimaryButton onClick={() => setStep(6)}>Back to dashboard</PrimaryButton>
                </div>
              </ScreenShell>
            )}

            {step === 9 && clientView && (
              <ScreenShell>
                <div className="flex-1 flex flex-col items-center justify-center text-center px-2">
                  <Globe size={26} className="text-teal-700 mb-3" />
                  <p className="text-xs text-slate-400 mb-1">Pay Arjun Mehta</p>
                  <p className="text-3xl font-semibold text-slate-900" style={{ fontFamily: "Fraunces" }}>${invoiceAmt || "850"}.00</p>
                  <p className="text-xs text-slate-400 mt-1 mb-6">Invoice FP-1043 · No account needed</p>
                  <div className="w-full space-y-2">
                    {["Pay with card", "Pay via ACH", "Pay via SEPA"].map((m) => (
                      <button key={m} className="w-full py-2.5 rounded-lg border border-slate-200 text-sm font-medium text-slate-600 hover:border-teal-600">{m}</button>
                    ))}
                  </div>
                  <p className="text-[10px] text-slate-300 mt-6">Secured & powered by FlowPay</p>
                </div>
                <button onClick={() => setClientView(false)} className="text-xs font-medium text-slate-400 flex items-center gap-1 justify-center mt-3">
                  <ChevronLeft size={13} /> back to freelancer view
                </button>
              </ScreenShell>
            )}
          </div>

          {/* footer nav for onboarding screens only */}
          {step <= 5 && (
            <div className="px-6 py-3 border-t border-slate-100 flex items-center justify-between">
              <button onClick={back} disabled={step === 0} className={"text-xs font-medium flex items-center gap-1 " + (step === 0 ? "text-slate-200" : "text-slate-400")}>
                <ChevronLeft size={13} /> Back
              </button>
              <span className="text-[11px] text-slate-300">Step {step + 1} of 6</span>
            </div>
          )}
        </div>
      </div>

      {/* Right notes panel */}
      <div className="flex-1 min-w-[220px]">
        <div className="p-4 rounded-xl bg-white border border-slate-200 mb-3">
          <p className="text-xs font-semibold text-slate-400 uppercase tracking-wide mb-2">Currently viewing</p>
          <p className="text-base font-semibold text-slate-800" style={{ fontFamily: "Fraunces" }}>{journey[step].label}</p>
          <p className="text-xs text-slate-500 mt-1.5 leading-relaxed">
            {step === 0 && "Entry point. One field, no friction — matches the JTBD of getting started without CA help."}
            {step === 1 && "Standard OTP verification, 3-attempt limit per the PRD's edge-case handling."}
            {step === 2 && "PAN + DigiLocker in one step, collapsing the PRD's two separate KYC screens for a faster demo."}
            {step === 3 && "Sets the RBI purpose code silently and switches on threshold tracking if unregistered."}
            {step === 4 && "Penny-drop verification is mocked with a timed confirmation — the real flow calls a bank partner API."}
            {step === 5 && "Day-1 payment infrastructure: matches Skydo, table stakes per the product thesis."}
            {step === 6 && "Compliance status surfaces on the home screen — the moat has to be visible daily, not buried."}
            {step === 7 && "Core payment experience: FX lock, FIRA and e-BRC auto-file in one motion, zero manual steps."}
            {step === 8 && "This screen is the moat. LUT gauge, GST pre-fill, advance tax, and threshold tracking in one place."}
            {step === 9 && "Two-sided growth loop — every link exposes a new foreign client to FlowPay at zero CAC."}
          </p>
        </div>
        <div className="p-4 rounded-xl bg-slate-900 text-slate-200">
          <p className="text-xs font-semibold text-teal-400 uppercase tracking-wide mb-2">What's mocked vs. real</p>
          <ul className="text-xs space-y-1.5 leading-relaxed text-slate-300">
            <li>• FX rates, bank verification, FIRA/e-BRC filing are simulated client-side.</li>
            <li>• No live PA-CB bank partner, GSTN/GSP, or EDPMS integration yet — those are regulatory dependencies, not UI work.</li>
            <li>• Interaction design, copy, and information architecture are final-fidelity, not placeholder.</li>
          </ul>
        </div>
      </div>
    </div>
  );
}
