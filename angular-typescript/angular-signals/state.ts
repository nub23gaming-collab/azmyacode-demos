// Clean Reactive State with Angular Signals (Zero RxJS Boilerplate) — @azmyacode
import { signal, computed, effect } from '@angular/core';

// 1. Writable signals replace BehaviorSubject<T>
export const price = signal(49);
export const quantity = signal(2);
export const discount = signal(0.1);

// 2. Derived state updates automatically with fine-grained dependency tracking
export const subtotal = computed(() => price() * quantity());
export const total = computed(() => subtotal() * (1 - discount()));

// 3. Side effects run only when tracked signals change (no manual unsubscribe)
export function initCartLogger() {
  return effect(() => {
    console.log(`Qty: ${quantity()} | Total: $${total().toFixed(2)}`);
  });
}

// 4. Clean state updates
export function addItem() {
  quantity.update((q) => q + 1);
}
