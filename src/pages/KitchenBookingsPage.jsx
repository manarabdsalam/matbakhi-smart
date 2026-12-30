import { useRef, useState } from 'react'
import { Check, Phone, Undo2, X } from 'lucide-react'
import { Navigate } from 'react-router'
import { BookingCard } from '@/components/bookings/BookingCard'
import { KitchenTabs } from '@/components/kitchen/KitchenTabs'
import { ChoiceGroup, EmptyState, Field, PageHeader } from '@/components/shared/basics'
import { Button } from '@/components/ui/button'
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { earliestDate } from '@/lib/kitchen'
import { useAuth, useBookings, useLanguage } from '@/state/contexts'

export function KitchenBookingsPage() {
  const { t } = useLanguage()
  const { user } = useAuth()
  const { received, pending, respond } = useBookings()
  const [status, setStatus] = useState('pending')
  const [rejecting, setRejecting] = useState(null)
  const [reason, setReason] = useState('')
  const [notice, setNotice] = useState('')
  const noticeRef = useRef(null)

  if (!user) return <Navigate to="/login" state={{ from: '/kitchen/bookings' }} replace />
  if (user.role !== 'seller') return <Navigate to="/kitchen" replace />

  const today = earliestDate(0)
  // الأقرب ميعادًا الأول
  const shown = received.filter((b) => b.status === status).sort((a, b) => a.date.localeCompare(b.date))

  const answer = (booking, next, why) => {
    const saved = respond(booking.id, next, why)
    setNotice(saved ? t.bookings.notice[next](booking.name) : t.bookings.storageFull)
    // الكارت بيختفي من القايمة، فالتركيز بيروح للرسالة
    noticeRef.current?.focus()
  }
  const submitRejection = (e) => {
    e.preventDefault()
    answer(rejecting, 'rejected', reason.trim())
    setRejecting(null)
  }

  return (
    <>
      <PageHeader title={user.kitchen} text={t.bookings.summary(pending)} arts={['cake', 'bechamel', 'miniPizza']} />
      <div className="mx-auto max-w-7xl px-4 pt-6 sm:px-6 lg:pt-10">
        <KitchenTabs />
        <ChoiceGroup
          hideLabel
          label={t.bookings.filter}
          name="booking-status"
          value={status}
          onChange={(next) => { setStatus(next); setNotice('') }}
          options={['pending', 'accepted', 'rejected', 'cancelled'].map((value) => ({
            value,
            label: `${t.bookings.filters[value]} (${received.filter((b) => b.status === value).length})`,
          }))}
        />
        <p ref={noticeRef} tabIndex={-1} role="status" className={notice ? 'mt-5 rounded-2xl bg-muted px-5 py-3 font-semibold outline-none wrap-anywhere' : 'sr-only'}>{notice}</p>

        <div className="mt-6">
          {shown.length === 0 ? (
            <EmptyState title={t.bookings.none[status]} text={received.length === 0 ? t.bookings.noneText : null} />
          ) : (
            <ul className="grid gap-5">
              {shown.map((booking) => {
                const late = booking.status === 'pending' && booking.date < today
                return (
                  <BookingCard
                    key={booking.id}
                    booking={booking}
                    title={booking.name}
                    details={
                      <a href={`tel:${booking.phone}`} className="mt-1 inline-flex min-h-10 items-center gap-2 font-semibold text-primary underline underline-offset-4">
                        <Phone className="size-4" aria-hidden="true" /> <bdi dir="ltr">{booking.phone}</bdi>
                      </a>
                    }
                    note={late ? t.bookings.late : booking.reason ? `${t.bookings.reason}: ${booking.reason}` : null}
                  >
                    {booking.status === 'pending' ? (
                      <>
                        <Button className="h-12 flex-1 text-base" disabled={late} onClick={() => answer(booking, 'accepted')} aria-label={`${t.bookings.accept}: ${booking.name}`}><Check /> {t.bookings.accept}</Button>
                        <Button variant="outline" className="h-12 flex-1 text-base" onClick={() => { setReason(''); setRejecting(booking) }} aria-label={`${t.bookings.reject}: ${booking.name}`}><X /> {t.bookings.reject}</Button>
                      </>
                    ) : booking.status !== 'cancelled' && (
                      <Button variant="outline" className="h-11 px-4" onClick={() => answer(booking, 'pending')} aria-label={`${t.bookings.undo}: ${booking.name}`}><Undo2 /> {t.bookings.undo}</Button>
                    )}
                  </BookingCard>
                )
              })}
            </ul>
          )}
        </div>
        <p className="mt-6 text-sm text-muted-foreground">{t.bookings.demo}</p>
      </div>

      <Dialog open={Boolean(rejecting)} onOpenChange={(open) => !open && setRejecting(null)}>
        {rejecting && (
          <DialogContent
            closeLabel={t.close}
            className="gap-5 p-6"
            onCloseAutoFocus={(e) => {
              if (!notice) return
              e.preventDefault()
              noticeRef.current?.focus()
            }}
          >
            <DialogHeader className="pe-10">
              <DialogTitle className="text-lg leading-snug font-bold wrap-anywhere">{t.bookings.rejectTitle(rejecting.name)}</DialogTitle>
              <DialogDescription>{t.bookings.rejectText}</DialogDescription>
            </DialogHeader>
            <form onSubmit={submitRejection} className="grid gap-5">
              <Field id="reject-reason" label={t.bookings.reasonLabel} hint={t.bookings.reasonHint} value={reason} maxLength={120} onChange={(e) => setReason(e.target.value)} />
              <div className="flex gap-2">
                <Button type="submit" className="h-11 flex-1">{t.bookings.rejectConfirm}</Button>
                <Button type="button" variant="outline" className="h-11 flex-1" onClick={() => setRejecting(null)}>{t.kitchen.cancel}</Button>
              </div>
            </form>
          </DialogContent>
        )}
      </Dialog>
    </>
  )
}
