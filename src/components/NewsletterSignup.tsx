/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { motion } from 'motion/react';
import { subscribeNewsletter } from '../lib/firebaseService';

export default function NewsletterSignup() {
  const [email, setEmail] = useState('');
  const [status, setStatus] = useState<'idle' | 'loading' | 'success' | 'error'>('idle');

  const handleSubscribe = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim() || !email.includes('@')) {
      setStatus('error');
      return;
    }
    setStatus('loading');
    try {
      await subscribeNewsletter(email.trim());
      setStatus('success');
      setEmail('');
    } catch (err) {
      console.error('Newsletter subscription failed:', err);
      setStatus('error');
    }
  };

  if (status === 'success') {
    return (
      <section className="bg-earth-beige/10 border-t border-earth-beige/40 py-16 md:py-20">
        <div className="max-w-md mx-auto px-6 text-center space-y-6">
          <span className="font-mono text-[10px] uppercase tracking-widest text-terracotta-dark font-semibold">The Clearing</span>
          <div className="space-y-2">
            <h3 className="font-serif text-2xl md:text-3xl font-medium text-earth-dark tracking-tight">Notes from the Clearing</h3>
          </div>
          <motion.div 
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="p-5 bg-sage-light/30 border border-sage-medium/15 rounded-2xl text-sage-dark text-xs sm:text-sm font-sans mx-auto max-w-sm"
          >
            <p className="font-semibold text-earth-dark">Thank you for subscribing.</p>
            <p className="font-light mt-0.5 text-[11px]">You are now registered to receive notes from the clearing.</p>
          </motion.div>
        </div>
      </section>
    );
  }

  return (
    <section className="bg-earth-beige/10 border-t border-earth-beige/40 py-16 md:py-20">
      <div className="max-w-md mx-auto px-6 text-center space-y-6">
        <span className="font-mono text-[10px] uppercase tracking-widest text-terracotta-dark font-semibold">The Clearing</span>
        <div className="space-y-2">
          <h3 className="font-serif text-2xl md:text-3xl font-medium text-earth-dark tracking-tight">Notes from the Clearing</h3>
          <p className="font-sans text-xs sm:text-sm text-sage-dark/85 font-light leading-relaxed">
            Receive monthly essays, field logs, and recommended books from Sadhana Forest and the dry evergreen canopy.
          </p>
        </div>

        <form onSubmit={handleSubscribe} className="space-y-2.5 max-w-sm mx-auto">
          <div className="flex flex-col sm:flex-row gap-2">
            <input
              type="email"
              required
              placeholder="Your email address"
              value={email}
              onChange={(e) => {
                setEmail(e.target.value);
                if (status === 'error') setStatus('idle');
              }}
              className="flex-grow px-4 py-2.5 rounded-xl bg-white border border-earth-beige focus:border-sage-medium text-xs sm:text-sm font-sans text-earth-dark focus:outline-none focus:ring-1 focus:ring-sage-medium/20"
            />
            <button
              type="submit"
              disabled={status === 'loading'}
              className="px-5 py-2.5 bg-sage-dark hover:bg-sage-deep disabled:bg-sage-dark/65 text-earth-sand rounded-xl font-mono text-xs font-semibold tracking-wider transition-colors duration-300 shrink-0 cursor-pointer"
            >
              {status === 'loading' ? 'Joining...' : 'Subscribe'}
            </button>
          </div>
          {status === 'error' && (
            <p className="font-mono text-[9px] text-red-600 text-left pl-1">Please enter a valid email address.</p>
          )}
        </form>
      </div>
    </section>
  );
}
