# Appwrite Collection Schema Guide

This guide helps you create the database collections in Appwrite Console to match the Arcade OS schema.

## Prerequisites
1. Create an Appwrite project at https://cloud.appwrite.io
2. Create a database named `arcade_os`
3. For each collection below, create the collection in Appwrite Console and add the specified attributes

---

## Collections & Attributes

### 1. profiles
User profiles linked to auth users.

| Attribute | Type | Required | Description |
|-----------|------|----------|-------------|
| user_id | string | Yes | Reference to auth user ID |
| username | string | No | Unique username |
| display_name | string | No | Display name |
| avatar_url | string | No | Profile picture URL |
| tier | string | No | bronze, silver, gold, diamond |
| total_xp | integer | No | Default: 0 |
| coin_balance | integer | No | Default: 50 |
| total_playtime_minutes | integer | No | Default: 0 |
| created_at | datetime | No | Auto-generated |
| updated_at | datetime | No | Auto-generated |

**Permissions**: 
- Read: Any (or role-based)
- Create: Authenticated users
- Update: Owner (user_id matches)
- Delete: Admin only

---

### 2. user_roles
User roles for access control.

| Attribute | Type | Required | Description |
|-----------|------|----------|-------------|
| user_id | string | Yes | Reference to auth user |
| role | string | Yes | admin, staff, customer |
| created_at | datetime | No | Auto-generated |

---

### 3. stations
Gaming stations/PCs in the cafe.

| Attribute | Type | Required | Description |
|-----------|------|----------|-------------|
| name | string | Yes | Station name |
| station_number | integer | Yes | Unique station number |
| station_type | string | No | PC, PS5, Xbox, VR |
| status | string | No | online, offline, maintenance |
| current_session_id | string | No | Active session reference |
| device_id | string | No | Linked device ID |
| hourly_rate | double | No | Default: 60.00 |
| is_available | boolean | No | Default: true |
| created_at | datetime | No | Auto-generated |
| updated_at | datetime | No | Auto-generated |

---

### 4. devices
IoT devices (smart plugs, ESP32).

| Attribute | Type | Required | Description |
|-----------|------|----------|-------------|
| device_code | string | Yes | Unique device code (e.g., DEV-001) |
| device_name | string | No | Friendly device name |
| station_id | string | No | Linked station ID |
| status | string | No | online, offline, pairing |
| power_state | boolean | No | Current power state |
| last_heartbeat | datetime | No | Last ping time |
| firmware_version | string | No | Device firmware |
| signal_strength | integer | No | WiFi signal strength |
| created_at | datetime | No | Auto-generated |
| updated_at | datetime | No | Auto-generated |

---

### 5. sessions
Gaming sessions.

| Attribute | Type | Required | Description |
|-----------|------|----------|-------------|
| user_id | string | Yes | User who started session |
| station_id | string | Yes | Station being used |
| status | string | No | running, paused, completed |
| started_at | datetime | No | Session start time |
| ended_at | datetime | No | Session end time |
| paused_at | datetime | No | When paused |
| total_paused_minutes | integer | No | Total pause time |
| coins_earned | integer | No | Coins earned this session |
| bill_amount | double | No | Total bill for session |
| notes | string | No | Any notes |
| created_at | datetime | No | Auto-generated |
| updated_at | datetime | No | Auto-generated |

---

### 6. rewards
Rewards catalog.

| Attribute | Type | Required | Description |
|-----------|------|----------|-------------|
| name | string | Yes | Reward name |
| description | string | No | Reward description |
| category | string | No | snacks, drinks, playtime, merch |
| coin_cost | integer | Yes | Cost in coins |
| stock_count | integer | No | -1 for unlimited |
| image_url | string | No | Reward image |
| is_popular | boolean | No | Mark as popular |
| is_enabled | boolean | No | Available for redemption |
| created_at | datetime | No | Auto-generated |
| updated_at | datetime | No | Auto-generated |

---

### 7. redemptions
Reward redemption requests.

| Attribute | Type | Required | Description |
|-----------|------|----------|-------------|
| user_id | string | Yes | User redeeming |
| reward_id | string | Yes | Reward being redeemed |
| status | string | No | pending, approved, rejected, fulfilled |
| approved_by | string | No | Admin who approved |
| approved_at | datetime | No | Approval time |
| fulfilled_at | datetime | No | Fulfillment time |
| notes | string | No | Any notes |
| created_at | datetime | No | Auto-generated |
| updated_at | datetime | No | Auto-generated |

---

### 8. achievements
Achievement definitions.

| Attribute | Type | Required | Description |
|-----------|------|----------|-------------|
| name | string | Yes | Achievement name |
| description | string | No | Achievement description |
| icon_name | string | No | Icon identifier |
| category | string | No | easy, medium, hard |
| xp_reward | integer | No | XP reward |
| coin_reward | integer | No | Coin reward |
| requirement_type | string | Yes | Type of requirement |
| requirement_value | integer | Yes | Target value |
| is_enabled | boolean | No | Available |
| created_at | datetime | No | Auto-generated |

---

### 9. user_achievements
Unlocked user achievements.

| Attribute | Type | Required | Description |
|-----------|------|----------|-------------|
| user_id | string | Yes | User who unlocked |
| achievement_id | string | Yes | Achievement reference |
| progress | integer | No | Current progress |
| unlocked_at | datetime | No | When unlocked |
| created_at | datetime | No | Auto-generated |

---

### 10. transactions
Coin transaction history.

| Attribute | Type | Required | Description |
|-----------|------|----------|-------------|
| user_id | string | Yes | User |
| type | string | Yes | earn, spend, bonus, adjustment |
| amount | integer | Yes | Coin amount (+/-) |
| balance_after | integer | Yes | Balance after transaction |
| reference_type | string | No | What triggered this |
| reference_id | string | No | Reference ID |
| description | string | No | Description |
| created_by | string | No | Who created (for adjustments) |
| created_at | datetime | No | Auto-generated |

---

### 11. bills
Payment bills.

| Attribute | Type | Required | Description |
|-----------|------|----------|-------------|
| user_id | string | Yes | User who owes |
| session_id | string | No | Related session |
| amount | double | Yes | Bill amount |
| status | string | No | pending, paid, cancelled |
| payment_method | string | No | How paid |
| paid_at | datetime | No | When paid |
| created_at | datetime | No | Auto-generated |

---

### 12. daily_missions
Daily mission definitions.

| Attribute | Type | Required | Description |
|-----------|------|----------|-------------|
| name | string | Yes | Mission name |
| description | string | No | Mission description |
| requirement_type | string | Yes | Type of requirement |
| requirement_value | integer | Yes | Target value |
| coin_reward | integer | Yes | Coins awarded |
| xp_reward | integer | No | XP awarded |
| is_enabled | boolean | No | Available |
| created_at | datetime | No | Auto-generated |

---

### 13. user_missions
User mission progress.

| Attribute | Type | Required | Description |
|-----------|------|----------|-------------|
| user_id | string | Yes | User |
| mission_id | string | Yes | Mission reference |
| progress | integer | No | Current progress |
| completed_at | datetime | No | When completed |
| mission_date | string | No | Date (YYYY-MM-DD) |
| created_at | datetime | No | Auto-generated |

---

### 14. bookings
Station reservations.

| Attribute | Type | Required | Description |
|-----------|------|----------|-------------|
| user_id | string | No | User who booked |
| station_id | string | No | Station reserved |
| station_type | string | No | Type of station |
| player_count | integer | No | Number of players |
| booking_date | string | Yes | Date (YYYY-MM-DD) |
| start_time | string | Yes | Start time (HH:MM) |
| duration_minutes | integer | No | Duration |
| status | string | No | pending, confirmed, cancelled |
| guest_name | string | No | Guest name (for non-members) |
| guest_phone | string | No | Guest phone |
| created_at | datetime | No | Auto-generated |

---

### 15. cafe_settings
Cafe configuration settings.

| Attribute | Type | Required | Description |
|-----------|------|----------|-------------|
| cafe_name | string | No | Default: Gaming Zone |
| logo_url | string | No | Cafe logo |
| contact_phone | string | No | Contact phone |
| contact_email | string | No | Contact email |
| address | string | No | Cafe address |
| opening_time | string | No | Default: 10:00 |
| closing_time | string | No | Default: 23:00 |
| coin_rate_per_minute | double | No | Default: 1.0 |
| signup_bonus | integer | No | Default: 50 |
| overtime_rate_multiplier | double | No | Default: 1.5 |
| power_on_with_session | boolean | No | Default: true |
| auto_power_off | boolean | No | Default: true |
| grace_period_minutes | integer | No | Default: 5 |
| allow_overtime | boolean | No | Default: true |
| updated_at | datetime | No | Auto-generated |

---

## Additional Collections

Create these collections as part of the Appwrite migration for the public launch and payments flows.

### launch_config
| Attribute | Type | Required | Description |
|-----------|------|----------|-------------|
| key | string | Yes | Config key |
| value | string | Yes | Config value |
| description | string | No | Admin-facing description |
| data_type | string | No | string, boolean, integer, datetime |
| updated_by | string | No | Admin user ID |
| updated_at | datetime | No | Last update timestamp |

### coin_purchases
| Attribute | Type | Required | Description |
|-----------|------|----------|-------------|
| user_id | string | Yes | Auth user ID |
| amount | integer | Yes | Paid amount |
| coins_to_add | integer | Yes | Coins to credit |
| payment_method | string | Yes | UPI, cash, card, etc. |
| payment_reference | string | No | External payment reference |
| status | string | Yes | pending, approved, rejected |
| approved_by | string | No | Admin user ID |
| approved_at | datetime | No | Approval timestamp |
| rejection_reason | string | No | Rejection note |
| created_at | datetime | No | Auto-generated |
| updated_at | datetime | No | Auto-generated |

### event_subscribers
| Attribute | Type | Required | Description |
|-----------|------|----------|-------------|
| email | string | Yes | Subscriber email |
| event_name | string | Yes | Event or campaign name |
| source | string | No | Signup source |
| created_at | datetime | No | Auto-generated |

## Storage

### profile_avatars bucket
- ID: `profile_avatars`
- File security: enabled
- Allowed extensions: `jpg`, `jpeg`, `png`, `webp`, `gif`
- Max size: `5 MB`
- Suggested bucket permissions:
  - `read("any")`
  - `create("users")`
  - `update("users")`
  - `delete("users")`

The frontend profile editor uploads avatar images to this bucket and stores the resulting Appwrite file view URL in `profiles.avatar_url`.

## Functions

### radroom_ops
- Runtime: `node-22`
- Entrypoint: `src/main.js`
- Build command: `npm install`
- Events:
  - `databases.arcade_os.collections.pre_registrations.documents.*.create`
  - `databases.arcade_os.collections.event_subscribers.documents.*.create`
  - `databases.arcade_os.collections.coin_purchases.documents.*.create`
- Scopes:
  - `messages.write`
  - `topics.read`

This function creates Appwrite Messaging email jobs for operational notifications. If your project does not yet have a messaging provider or actual targets/subscribers configured, it returns a graceful fallback instead of breaking the user flow.

## Messaging

### radroom_updates topic
- Topic ID: `radroom_updates`
- Name: `RAD ROOM Updates`
- Subscribe permissions: `any`

This topic is the Appwrite Messaging destination used by `radroom_ops`. Actual outbound delivery still requires an enabled email provider and real targets/subscribers in Appwrite Messaging.

---

## Quick Setup Script (Optional)

You can also use the Appwrite CLI to create collections programmatically. After installing Appwrite CLI:

```bash
# Login to Appwrite
appwrite login

# Create collections
appwrite databases create-collection --databaseId arcade_os --collectionId profiles --name Profiles
# ... repeat for each collection

# Add attributes
appwrite databases create-string-attribute --collectionId profiles --key user_id --required true --size 128
# ... repeat for each attribute
```

---

## Next Steps

1. Create all collections in Appwrite Console
2. Add all attributes as specified above
3. Set appropriate permissions for each collection
4. Create the `profile_avatars` storage bucket
5. Create the `radroom_updates` messaging topic
6. Deploy the `radroom_ops` function
7. Configure an Appwrite Messaging email provider if you need outbound emails
8. Update `.env.local` with your Appwrite credentials
9. Test the application

For real-time subscriptions, you'll also need to enable real-time for relevant collections in Appwrite Console.
