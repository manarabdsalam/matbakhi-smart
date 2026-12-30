import { useRef, useState } from 'react'
import { Link } from 'react-router'
import { BookingCard } from '@/components/bookings/BookingCard'
import { EmptyState, PageHeader } from '@/components/shared/basics'
import { Button } from '@/components/ui/button'
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { useBookings, useLanguage } from '@/state/contexts'

export function OrdersPage() {
  const { t, text } = useLanguage()
  const { sent, cancel } = useBookings()
  const [cancelling, setCancelling] = useState(null)
  const [notice, setNotice] = useState('')
  const noticeRef = useRef(null)
  const kept = useRef(true)

  const confirmCancel = () => {
    kept.current = false
    setNotice(t.bookings.cancelResult[cancel(cancelling.id)])
    setCancelling(null)
  }

  const noteFor = (booking) => {
    if (booking.status === 'cancelled') return t.bookings.buyerNote.cancelled
    if (!booking.sellerId) return t.bookings.sample
    if (booking.status === 'rejected' && booking.reason) return `${t.bookings.reason}: ${booking.reason}`
    return t.bookings.buyerNote[booking.status]
  }

  return (
    <>
      <PageHeader title={t.bookings.sent} text={t.bookings.sentText} arts={['feteer', 'mahshi', 'basbousa']} />
      <div className="mx-auto max-w-7xl px-4 pt-10 sm:px-6 lg:pt-14">
        <p ref={noticeRef} tabIndex={-1} role="status" className={notice ? 'mb-6 rounded-2xl bg-muted px-5 py-3 font-semibold outline-none' : 'sr-only'}>{notice}</p>
        {sent.length === 0 ? (
          <EmptyState title={t.bookings.noOrders} text={t.bookings.noOrdersText} />
        ) : (
          <ul className="grid gap-5">
            {sent.map((booking) => (
              <BookingCard key={booking.id} booking={booking} title={text(booking.cook)} note={noteFor(booking)}>
                {booking.status === 'pending' && (
                  <Button variant="outline" className="h-11 px-4" onClick={() => { kept.current = true; setCancelling(booking) }} aria-label={`${t.bookings.cancel}: ${text(booking.cook)}`}>{t.bookings.cancel}</Button>
                )}
              </BookingCard>
            ))}
          </ul>
        )}
        <Button asChild className="mt-8 h-12 rounded-full px-6 text-base"><Link to="/market">{t.kitchen.viewMarket}</Link></Button>
        <p className="mt-6 text-sm text-muted-foreground">{t.bookings.demo}</p>
      </div>

      <Dialog open={Boolean(cancelling)} onOpenChange={(open) => !open && setCancelling(null)}>
        {cancelling && (
          <DialogContent
            closeLabel={t.close}
            className="gap-5 p-6"
            onCloseAutoFocus={(e) => {
              // زرار الإلغاء اختفى من الكارت، فالتركيز بيروح للرسالة
              if (kept.current) return
              e.preventDefault()
              noticeRef.current?.focus()
            }}
          >
            <DialogHeader className="pe-10">
              <DialogTitle className="text-lg leading-snug font-bold wrap-anywhere">{t.bookings.cancelTitle(text(cancelling.cook))}</DialogTitle>
              <DialogDescription>{t.bookings.cancelText}</DialogDescription>
            </DialogHeader>
            <div className="flex gap-2">
              <Button className="h-11 flex-1" onClick={confirmCancel}>{t.bookings.cancel}</Button>
              <Button variant="outline" className="h-11 flex-1" onClick={() => setCancelling(null)}>{t.bookings.keep}</Button>
            </div>
          </DialogContent>
        )}
      </Dialog>
    </>
  )
}
