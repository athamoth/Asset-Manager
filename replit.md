# Wealthly - Personal Finance Tracker

A production-ready mobile finance tracking app built with Expo React Native.

## Architecture

- **Frontend**: Expo Router (file-based routing), React Native, TypeScript
- **State**: React Context + AsyncStorage for local persistence
- **UI**: Custom components with DM Sans font, react-native-svg charts
- **Backend**: Express.js (serves landing page + API scaffold)

## Features

- **Home Dashboard**: Balance overview, monthly stats, recent transactions
- **Transaction History**: Searchable, filterable list with income/expense toggle
- **Add Entry**: Smart form with categories, payment modes, tags, notes
- **Reports**: SVG pie chart by category, bar chart by month, CSV export
- **Settings**: Manage categories, payment modes, tags; data export

## File Structure

```
app/
  _layout.tsx          # Root layout with providers (AppProvider, QueryClient, fonts)
  (tabs)/
    _layout.tsx        # Tab navigation (NativeTabs for iOS 26+ liquid glass)
    index.tsx          # Home dashboard
    transactions.tsx   # Transaction history with search/filter
    reports.tsx        # Charts and analytics
    settings.tsx       # Manage categories, payment modes, tags
  add-entry.tsx        # Add income/expense modal
  transaction/
    [id].tsx           # Transaction detail + delete
components/
  BalanceCard.tsx      # Gradient balance overview card
  TransactionCard.tsx  # Animated transaction list item
  ErrorBoundary.tsx    # Error boundary component
  KeyboardAwareScrollViewCompat.tsx
contexts/
  AppContext.tsx       # Main state: transactions, categories, payment modes, tags
lib/
  storage.ts           # AsyncStorage helpers + default data
  query-client.ts      # React Query + API config
constants/
  colors.ts            # Dark navy + emerald green theme
```

## Theme

- **Primary**: Deep navy (#0A1628) background
- **Accent**: Emerald green (#00C896) for income
- **Alert**: Coral red (#FF5C5C) for expenses
- **Font**: DM Sans (400 Regular, 500 Medium, 700 Bold)

## Data Models

- **Transaction**: id, type, amount, categoryId, paymentModeId, date, notes, tagIds
- **Category**: id, name, icon, color, type (income|expense|both)
- **PaymentMode**: id, name, icon
- **Tag**: id, name, color

## Running the App

- Frontend: `npm run expo:dev` (port 8081)
- Backend: `npm run server:dev` (port 5000)
- Scan QR code in Expo Go to test on physical device
