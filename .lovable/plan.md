

# 🎮 Gaming Cafe Rewards Platform - "Arcade OS"
## Complete Build with IoT Station Control

---

## Design System: "Arcade OS"
- **Dark background** (#0A0A0F) with subtle grain texture
- **Neon accents**: Primary red/orange (#FF4D4D), secondary cyan (#00D4FF)
- **Glass cards**: Semi-transparent with blur backdrop
- **Typography**: Bold headers, crisp spacing, minimal text
- **Status chips** everywhere for quick scanning
- **Micro-interactions**: Hover lifts, animated counters, smooth transitions

---

## 🌐 Public Pages

### Landing Page ("The Lobby")
**Hero Section**
- Split layout: Left text + CTA buttons, Right Spline 3D scene
- Headline: "PLAY. EARN. DOMINATE."
- 3 CTAs: "Enter Arena" (login), "View Rewards", "Check Live Seats"
- Spline embed: Animated gaming desk/arcade cabinet with floating hologram labels

**Live Cafe Status Bar** (sticky)
- Real-time display: Stations available (5/12), Peak time, Today's special reward, Next event
- Updates via Supabase realtime

**Interactive "How It Works" Stepper**
- 3-step horizontal stepper with micro-animations per step
- Sign up → coin burst, Start gaming → timer animation, Claim rewards → drawer opens

**Rewards Teaser Grid**
- 6 reward cards preview with coin costs and "Popular 🔥" badges
- Locked state preview for unauthenticated users

**Social Proof Section**
- Photo gallery (6 images)
- 3 testimonial cards
- Stats: "100+ active gamers, 50,000+ coins earned"

**Station Booking Widget**
- Time picker, player count, station type (PC/PS)
- Availability preview before signup

### Additional Public Pages
- `/rewards-preview` - Full rewards catalog (read-only)
- `/events` - Upcoming tournaments and events
- `/contact` - Cafe info and location

---

## 👤 Customer App

### Dashboard ("Player HUD")
**Top Area**
- Avatar, username, tier badge (Bronze/Silver/Gold/Diamond)
- XP progress bar with glow animation ("Next tier in 240 XP")
- Animated coin balance counter

**Active Session Card** (when playing)
- Live timer (counting up)
- Coins per minute display
- Current station name
- Bill estimate

**Daily Missions**
- "Play 30 mins today → +50 coins"
- "Bring a friend → +100 coins"
- "Redeem your first reward → +25 coins"
- Progress bars for each mission

**Quick Stats**
- Total playtime, rewards redeemed, achievements unlocked

### Rewards Store
- Grid layout with filter tabs (Snacks / Drinks / Playtime / Merch)
- Card states: Available, Locked ("Need 120 more coins"), Out of stock
- One-tap redemption with confirmation modal
- Redemption history tab

### Achievements ("Badge Wall")
- Categories: Easy / Weekly / Legendary
- Progress rings showing completion percentage
- "Almost there" highlights for near-complete achievements
- Unlock confetti animation

### Leaderboard
- **Weekly leaderboard** (resets every Monday)
- **Monthly Hall of Fame** (permanent)
- Current user rank highlighted
- Rank change animations (+2 ↑)

### History
- Session history with duration, coins earned, date
- Redemption history with status (Approved/Pending/Rejected)

---

## 🛠️ Owner/Staff Admin Panel

### Control Room Overview
**KPI Cards**
- Active stations (real-time)
- Today's revenue
- Pending payments
- Redemptions pending

**Revenue Chart**
- Daily/Weekly/Monthly toggle
- Visual trend line

**Recent Activity Feed**
- Real-time log of sessions, redemptions, payments

### Stations Grid (Core Feature) ⭐
**Grid Layout** - All stations at a glance

**Each Station Tile Shows:**
- Station name + number
- Device status: ONLINE / OFFLINE
- Session status: IDLE / RUNNING / OVERTIME
- Current user (if active)
- Timer + estimated bill
- Power state indicator

**One-Tap Actions:**
- **Start Session**: Opens modal → select user → confirm → power ON + timer starts
- **Pause**: Pauses timer, optional power limit
- **Add Time**: Add 30/60/90 minutes
- **End Session**: Triggers safety countdown → power OFF → bill generated
- **Transfer**: Move session to another station

### Power Safety UX ⚠️
**When ending session:**
1. Confirmation modal appears
2. Warning: "Session will end in 10 seconds. Save your game!"
3. Countdown: 10...9...8... with **Cancel** button
4. Power OFF + bill generation
5. SMS/notification to customer (future)

### Billing Management
- Pending bills list
- Mark as paid (cash/UPI/card)
- Generate receipt
- Bill history with filters

### User Management
- All registered users list
- Search and filter
- View user details: playtime, coins, tier, redemptions
- Manual coin adjustment (+/- with reason log)
- Ban/suspend user

### Rewards Management
- CRUD for rewards
- Set coin prices, stock levels
- Enable/disable items
- Popular/featured badge toggle
- Photo upload

### Redemptions Queue
- Pending redemptions with user info
- Approve / Reject buttons
- Mark as fulfilled
- Filter by status

### Devices Management (IoT)
**Device List View**
- All paired devices with status
- Last ping time
- Signal strength indicator

**Add Device Flow:**
1. Click "Add Device"
2. Scan QR code or enter device code
3. Assign to station (dropdown)
4. Test power (ON for 2 sec verification)
5. Save

**Device Card Shows:**
- Device ID
- Assigned station
- Status: ONLINE / OFFLINE
- Last heartbeat timestamp
- Actions: Unpair, Reassign, Test

**Offline Handling:**
- Station shows "Device Offline" badge
- Actions disabled except "Manual Session Mode"
- Alert banner for staff

### Settings
**Cafe Configuration**
- Cafe name, logo, contact info
- Operating hours

**Pricing Rules**
- Coin rate per minute (default: 1 coin/min)
- Signup bonus (default: 50 coins)
- Overtime rate

**Power Policies (Smart Auto-Rules)**
- Toggle: "Power ON only when session started"
- Toggle: "Auto OFF after session ends"
- Grace period: 2/5/10 minutes
- Overtime allowed toggle

**Staff Management**
- Add/remove staff accounts
- Role assignment (Owner/Staff)

---

## 🗄️ Database Structure (Supabase)

### Tables
- `profiles` - User profiles with avatar, tier, total_xp
- `user_roles` - Admin/Staff role assignments (separate for security)
- `sessions` - Gaming sessions with start/end time, station, coins earned
- `rewards` - Reward catalog
- `redemptions` - User redemptions with status
- `achievements` - Achievement definitions
- `user_achievements` - User's unlocked achievements
- `stations` - Station info and current status
- `devices` - IoT devices with pairing info
- `transactions` - Coin credit/debit log
- `daily_missions` - Mission definitions
- `user_missions` - User mission progress
- `bookings` - Station reservations

### Real-time Features
- Station status updates
- Session timers
- Coin balance changes
- Redemption approvals
- Device heartbeats

---

## 📱 Page Routes

**Public**
- `/` - Landing page
- `/rewards-preview` - Rewards catalog
- `/events` - Events page
- `/login` - Authentication

**Customer**
- `/app/dashboard` - Player HUD
- `/app/rewards` - Rewards store
- `/app/achievements` - Badge wall
- `/app/leaderboard` - Rankings
- `/app/history` - Activity history

**Admin/Staff**
- `/admin/overview` - Control room
- `/admin/stations` - Live stations grid
- `/admin/billing` - Bills management
- `/admin/users` - User management
- `/admin/rewards` - Rewards CRUD
- `/admin/redemptions` - Approval queue
- `/admin/devices` - IoT device management
- `/admin/settings` - Configuration

---

## ✨ Micro-interactions & Polish
- Card hover: subtle lift + shadow
- Coin counter: animated number roll
- XP bar: glowing fill animation
- Achievement unlock: confetti burst
- Leaderboard: rank change slide animation
- Power toggle: confirmation pulse
- Status chips: color-coded with subtle pulse for active states

