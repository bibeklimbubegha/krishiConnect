import { User, Leaf, MapPin, Phone } from 'lucide-react'

export default function ProfilePage() {
  return (
    <div className="space-y-5">
      <section className="rounded-3xl border border-emerald-100 bg-white/80 p-6 shadow-sm">
        <p className="text-base font-semibold text-slate-900">My profile</p>
        <p className="mt-1 text-sm text-slate-600">
          This page will show your farmer/buyer details after login is added.
        </p>
      </section>

      <section className="grid gap-5 lg:grid-cols-3">
        <div className="rounded-3xl border border-emerald-100 bg-white/80 p-7 shadow-sm lg:col-span-2">
          <div className="flex items-center gap-4">
            <div className="flex h-14 w-14 items-center justify-center rounded-3xl bg-emerald-700 text-white">
              <User className="h-7 w-7" />
            </div>
            <div className="min-w-0">
              <p className="truncate text-lg font-semibold text-slate-900">
                Demo User
              </p>
              <p className="truncate text-sm text-slate-600">Farmer • Nepal</p>
            </div>
          </div>

          <div className="mt-6 grid gap-3 sm:grid-cols-2">
            <div className="rounded-3xl border border-emerald-100 bg-gradient-to-br from-emerald-50 to-white p-5">
              <div className="flex items-center gap-2 text-sm font-semibold text-emerald-900">
                <Leaf className="h-5 w-5" />
                Crops
              </div>
              <p className="mt-2 text-base font-semibold text-slate-900">
                Tomato, Potato, Rice
              </p>
            </div>
            <div className="rounded-3xl border border-emerald-100 bg-gradient-to-br from-emerald-50 to-white p-5">
              <div className="flex items-center gap-2 text-sm font-semibold text-emerald-900">
                <MapPin className="h-5 w-5" />
                Location
              </div>
              <p className="mt-2 text-base font-semibold text-slate-900">
                Kathmandu Valley
              </p>
            </div>
          </div>
        </div>

        <div className="rounded-3xl border border-emerald-100 bg-white/80 p-7 shadow-sm">
          <p className="text-base font-semibold text-slate-900">Contact</p>
          <p className="mt-1 text-sm text-slate-600">
            Replace with real data once login is added.
          </p>

          <div className="mt-5 space-y-3">
            <div className="flex items-center gap-3 rounded-2xl border border-emerald-100 bg-white px-4 py-4">
              <Phone className="h-5 w-5 text-emerald-700" />
              <p className="text-base text-slate-700">+977 98XXXXXXXX</p>
            </div>
            <div className="rounded-2xl border border-emerald-100 bg-emerald-50 px-5 py-4 text-sm text-emerald-900">
              Tip: store profile data on `api.User` (role, phone, location) or
              a separate `UserProfile` for cleaner normalization.
            </div>
          </div>
        </div>
      </section>
    </div>
  )
}

