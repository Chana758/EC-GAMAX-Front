import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { useSelector } from 'react-redux';
import { Mail, Phone, MapPin, Send, Facebook, MessageSquare, CheckCircle2, Clock, Package, HelpCircle, Bell, ChevronRight } from 'lucide-react';
import { isValidEmail, isRequired } from "../../../utils/validateForm";
import notificationApi from "../../api/notificationApi";
import useShopSettings from "../../hooks/useShopSettings";
import getErrorMessage from "../../../utils/getErrorMessage";
import SocialLink from "../../components/common/SocialLink";
import Textarea from "../../components/common/Textarea";
import Button from "../../components/common/Button";

const Contact = () => {
  const { settings } = useShopSettings();
  const contact = settings?.contact ?? {};
  const user = useSelector((s) => s.auth.user);
  // Logged in: name and email are filled in already.
  // "website" is a trap for robots: people never see it, so it stays empty
  const [form, setForm] = useState(() => ({ name: user?.name ?? '', email: user?.email ?? '', message: '', website: '' }));
  const [error, setError] = useState('');
  const [sent, setSent] = useState(false);
  const [sending, setSending] = useState(false);

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!isRequired(form.name)) {
      setError('Please enter your name.');
      return;
    }
    if (!isValidEmail(form.email)) {
      setError('Please enter a valid email address.');
      return;
    }
    if (form.message.trim().length < 10) {
      setError('Please tell us a little more (at least 10 characters).');
      return;
    }

    setSending(true);
    try {
      await notificationApi.contact({
        name: form.name.trim(),
        email: form.email.trim(),
        message: form.message.trim(),
        website: form.website,
      });
      setSent(true);
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="bg-white py-16 md:py-24">
      <div className="max-w-7xl 3xl:max-w-[100rem] mx-auto px-6 md:px-16">
        <div className="text-center mb-16">
          <span className="text-orange-600 font-black uppercase tracking-[0.3em] text-[10px] mb-4 block">
            Get In Touch
          </span>
          <h1 className="text-4xl md:text-5xl font-black italic uppercase tracking-tighter text-gray-900 mb-4">
            Contact <span className="text-orange-600 font-black">Us</span>
          </h1>
          <p className="text-gray-500 font-medium max-w-xl mx-auto">
            A question about a product, an order or a warranty? Send us a message and we'll reply by email.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 items-start">
          <div className="space-y-10">
            <div>
              <h2 className="text-2xl font-black italic uppercase tracking-tighter text-gray-900 mb-6">
                Contact Information
              </h2>
              <div className="space-y-6">
                {contact.address && (
                <div className="flex items-start gap-5">
                  <div className="bg-orange-100 p-3 rounded-2xl text-orange-600"><MapPin size={24} /></div>
                  <div>
                    <h4 className="font-bold text-gray-900 uppercase text-xs tracking-widest mb-1">Our Shop</h4>
                    <p className="text-gray-500 text-sm leading-relaxed">{contact.address}</p>
                  </div>
                </div>
                )}

                {contact.phone && (
                <div className="flex items-start gap-5">
                  <div className="bg-orange-100 p-3 rounded-2xl text-orange-600"><Phone size={24} /></div>
                  <div>
                    <h4 className="font-bold text-gray-900 uppercase text-xs tracking-widest mb-1">Direct Call</h4>
                    <a href={`tel:${contact.phone.replace(/[^\d+]/g, '')}`} className="text-gray-500 text-sm font-bold hover:text-orange-600">{contact.phone}</a>
                  </div>
                </div>
                )}

                {contact.email && (
                <div className="flex items-start gap-5">
                  <div className="bg-orange-100 p-3 rounded-2xl text-orange-600"><Mail size={24} /></div>
                  <div>
                    <h4 className="font-bold text-gray-900 uppercase text-xs tracking-widest mb-1">Email Us</h4>
                    <a href={`mailto:${contact.email}`} className="text-gray-500 text-sm font-bold hover:text-orange-600 break-all">{contact.email}</a>
                  </div>
                </div>
                )}

                <div className="flex items-start gap-5">
                  <div className="bg-orange-100 p-3 rounded-2xl text-orange-600"><Clock size={24} /></div>
                  <div>
                    <h4 className="font-bold text-gray-900 uppercase text-xs tracking-widest mb-1">Opening Hours</h4>
                    <p className="text-gray-500 text-sm font-bold">{contact.hours || '8:00 AM – 8:00 PM, every day'}</p>
                  </div>
                </div>
              </div>
            </div>

            {(contact.facebook || contact.telegram) && (
            <div>
              <h4 className="font-bold text-gray-900 uppercase text-[10px] tracking-[0.3em] mb-4">Follow Our Updates</h4>
              <div className="flex gap-4">
                {contact.facebook && <SocialLink icon={<Facebook size={20} />} href={contact.facebook} variant="light" size="w-12 h-12" label="Facebook" />}
                {contact.telegram && <SocialLink icon={<MessageSquare size={20} />} href={contact.telegram} variant="light" size="w-12 h-12" label="Telegram" />}
              </div>
            </div>
            )}

            {/* Answers people usually look for, before they write */}
            <div className="rounded-3xl border border-gray-100 bg-gray-50 p-6">
              <h4 className="font-bold text-gray-900 uppercase text-[10px] tracking-[0.3em] mb-4">Quick Help</h4>
              <ul className="space-y-1">
                {[
                  { to: '/orders', icon: Package, label: 'Where is my order?' },
                  { to: '/faqs', icon: HelpCircle, label: 'Delivery, payment and warranty answers' },
                  { to: '/settings?tab=notifications', icon: Bell, label: 'Get order updates in Telegram' },
                ].map(({ to, icon: Icon, label }) => (
                  <li key={to}>
                    <Link to={to} className="group flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-bold text-gray-700 hover:bg-white hover:text-orange-600 transition-colors">
                      <Icon size={18} className="text-orange-600 shrink-0" />
                      <span className="flex-1">{label}</span>
                      <ChevronRight size={16} className="text-gray-300 group-hover:text-orange-600" />
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          <div className="bg-gray-50 p-8 md:p-10 rounded-[2.5rem] border border-gray-100 shadow-sm relative overflow-hidden">
            <div className="absolute -right-10 -top-10 w-40 h-40 bg-orange-600/5 rounded-full blur-3xl"></div>

            {sent ? (
              <div className="relative z-10 text-center py-10">
                <div className="flex justify-center mb-4">
                  <CheckCircle2 size={48} className="text-green-500" />
                </div>
                <h3 className="font-black text-lg text-gray-900 mb-2">Message Sent!</h3>
                <p className="text-sm text-gray-500 mb-1">
                  Thanks {form.name}, we've received your message.
                </p>
                <p className="text-sm text-gray-500">We'll reply to {form.email} as soon as we can.</p>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="relative z-10 space-y-5">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                  <div className="space-y-2">
                    <label className="block text-[10px] font-black uppercase tracking-widest text-gray-400 ml-1">Your Name</label>
                    <input
                      type="text" name="name" placeholder="John Doe"
                      value={form.name} onChange={handleChange}
                      className="w-full bg-white border-2 border-transparent focus:border-orange-600 rounded-2xl p-4 text-sm outline-none transition-all shadow-sm font-bold"
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="block text-[10px] font-black uppercase tracking-widest text-gray-400 ml-1">Email Address</label>
                    <input
                      type="email" name="email" placeholder="example@mail.com"
                      value={form.email} onChange={handleChange}
                      className="w-full bg-white border-2 border-transparent focus:border-orange-600 rounded-2xl p-4 text-sm outline-none transition-all shadow-sm font-bold"
                    />
                  </div>
                </div>

                <Textarea
                  label="How can we help?"
                  name="message"
                  value={form.message}
                  onChange={handleChange}
                  placeholder="Tell us how we can help. For an order, include your order number."
                  rows="5"
                />

                {error && <p className="text-[11px] font-bold text-red-500">{error}</p>}

                {/* Robots fill every field; people never see this one */}
                <input
                  type="text" name="website" value={form.website} onChange={handleChange}
                  tabIndex={-1} autoComplete="off" aria-hidden="true"
                  className="absolute -left-[9999px] h-px w-px opacity-0"
                />
                <Button type="submit" variant="primary" fullWidth icon={Send} className="py-5 rounded-2xl" disabled={sending}>
                  {sending ? 'Sending…' : 'Send Message'}
                </Button>
              </form>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Contact;