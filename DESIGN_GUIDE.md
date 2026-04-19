# Internee Management System - Modern Design Guide

## Overview
This document provides a comprehensive guide for applying modern, professional SaaS design patterns to all pages in the Internee Management System.

## Design System

### Color Palette
- **Primary**: Cyan/Blue gradient (`from-cyan-500 to-blue-600`)
- **Secondary**: Green/Emerald (`from-emerald-500 to-green-600`)
- **Accent**: Purple/Pink (`from-purple-500 to-pink-600`)
- **Danger**: Red (`from-red-500 to-red-600`)
- **Warning**: Amber/Orange (`from-amber-500 to-orange-600`)
- **Neutral**: Slate (50-900)

### Typography Hierarchy
- **Page titles**: `text-3xl md:text-4xl font-bold`
- **Section titles**: `text-xl md:text-2xl font-bold`
- **Card titles**: `text-lg font-bold`
- **Body text**: `text-sm text-slate-700`
- **Labels**: `text-xs font-semibold text-slate-700`

### Spacing & Layout
- **Page margins**: `px-4 lg:px-8 py-5 lg:py-8`
- **Content sections**: `space-y-8`
- **Component sections**: `gap-5` or `gap-6`
- **Card padding**: `p-6`

### Component Patterns

#### 1. Page Structure
```typescript
<div className="space-y-8">
  {/* Page Header */}
  <PageHeader 
    icon={IconComponent}
    title="Page Title"
    description="Optional description"
  />

  {/* Key Metrics (if applicable) */}
  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
    <StatCard label="..." value={...} icon={...} color="blue" />
    {/* More StatCards */}
  </div>

  {/* Main Content */}
  <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
    {/* Full width or 2/3 width content */}
    <motion.div ...>
      <Card>
        {/* Content */}
      </Card>
    </motion.div>

    {/* Sidebar content (1/3 width on desktop) */}
    <motion.div className="space-y-5">
      {/* Small cards or additional info */}
    </motion.div>
  </div>
</div>
```

#### 2. StatCard Component
For displaying key metrics:
```typescript
<StatCard
  label="Metric Name"
  value={123}
  icon={IconComponent}
  color="blue" | "green" | "purple" | "orange" | "red"
  trend={{ value: 5, isPositive: true }} // Optional
/>
```

#### 3. Card with Data
```typescript
<Card>
  <CardHeader>
    <CardTitle className="flex items-center gap-2">
      <IconComponent className="h-5 w-5 text-cyan-600" />
      Title
    </CardTitle>
    <p className="mt-1 text-sm text-slate-600">Description</p>
  </CardHeader>
  <CardContent>
    {/* Content */}
  </CardContent>
</Card>
```

#### 4. Table Data
```typescript
<Card>
  <CardHeader>
    <CardTitle>Table Title</CardTitle>
  </CardHeader>
  <CardContent>
    <Table>
      <TableHead>
        <TableRow>
          <TableHeaderCell>Column 1</TableHeaderCell>
          <TableHeaderCell>Column 2</TableHeaderCell>
        </TableRow>
      </TableHead>
      <TableBody>
        {data.map(item => (
          <TableRow key={item.id}>
            <TableCell>{item.col1}</TableCell>
            <TableCell>{item.col2}</TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  </CardContent>
</Card>
```

#### 5. Action Buttons Group
```typescript
<div className="flex flex-wrap gap-2 sm:flex-nowrap">
  <Button variant="secondary" size="sm">Secondary</Button>
  <Button variant="outline" size="sm">Outline</Button>
  <Button variant="primary" size="sm">Primary</Button>
</div>
```

#### 6. Status Badge Groups
```typescript
<Badge tone="success">Completed</Badge>
<Badge tone="warning">In Progress</Badge>
<Badge tone="danger">Alert</Badge>
<Badge tone="info">Info</Badge>
```

## Animation Patterns

### Page Load Animation
```typescript
import { motion } from 'framer-motion'

<motion.div
  initial={{ opacity: 0, y: 20 }}
  animate={{ opacity: 1, y: 0 }}
  transition={{ duration: 0.5, delay: 0.1 }}
>
  {/* Content */}
</motion.div>
```

### Card Hover Effect
```typescript
<motion.div whileHover={{ y: -4 }} className="h-full">
  <Card>{/* Content */}</Card>
</motion.div>
```

### Progress Bars
```typescript
<div className="w-full h-2 rounded-full bg-slate-200 overflow-hidden">
  <motion.div
    initial={{ width: 0 }}
    animate={{ width: `${percent}%` }}
    transition={{ duration: 1, delay: 0.3 }}
    className="h-full bg-gradient-to-r from-cyan-500 to-blue-600"
  />
</div>
```

## Remaining Pages to Update

### Internee Pages (6 remaining)
1. **InterneeCVPage** - Show CV file with score/stats
   - Use StatCard for AI scores
   - Display file upload area with modern design
   - Show ranking/score with progress bar

2. **InterneeAttendancePage** - Attendance tracker
   - Calendar or timeline view
   - StatCard for attendance percentage
   - List of attendance records with dates

3. **InterneeKanbanPage** - Task kanban board
   - Three columns: TODO, IN_PROGRESS, DONE
   - Drag-able cards (if using react-beautiful-dnd)
   - Task completion percentages

4. **InterneeLogsPage** - Daily logs viewer
   - Timeline or list of logs
   - Log detail cards with mood indicators
   - Date filter or search

5. **InterneeReportsPage** - Weekly/monthly reports
   - Report cards with generated content
   - Download/export buttons
   - Key metrics summary

6. **InterneeRateCoachPage** - Coach rating form
   - Star rating components
   - Text input with character count
   - Submit button with validation

7. **InterneeCertificatePage** - Certificate viewer
   - Certificate preview
   - Download button
   - Share options

### Coach Pages (7 remaining)
1. **CoachCVsPage** - CV management, ranking
   - Table of CVs with rank/score
   - Filter and sort options
   - View/download CV actions

2. **CoachInterneesPage** - Manage internees
   - List of assigned internees
   - Quick stats per internee
   - Action buttons (approve, view, etc.)

3. **CoachAssignTasksPage** - Assign tasks to internees
   - Form to create/assign tasks
   - List of pending assignments
   - Task management interface

4. **CoachLogsPage** - Review internee logs
   - Filter by internee
   - Log detail cards
   - Response/feedback interface

5. **CoachEvaluationPage** - Monthly evaluations
   - Evaluation form
   - Internee list with form status
   - Analytics/insights

6. **CoachAlertsPage** - Burnout alerts
   - Alert list with severity indicators
   - Alert details and recommendations
   - Action tracking

7. **CoachCompletionPage** - Completion metrics
   - Completion status for each internee
   - Summary statistics
   - Export/report options

### University Pages (6 remaining)
1. **UniversityInterneesPage** - Internee directory
   - Table of all internees
   - Filter by company, status
   - Quick view/details modals

2. **UniversityAttendancePage** - Cohort attendance tracking
   - Chart showing attendance trends
   - Table with attendance by internee
   - Attendance requirements display

3. **UniversityCloPloPage** - CLO/PLO mapping
   - Mapping matrix visualization
   - Course outcomes alignment
   - Assessment data

4. **UniversityEvaluationsPage** - Evaluation results
   - Evaluation scores by internee
   - Distribution charts
   - Export capabilities

5. **UniversityAlertsPage** - AI alerts and warnings
   - Alert list with priority
   - Alert details and context
   - Bulk actions

6. **UniversityCertificatesPage** - Certificate management
   - List of certificates
   - Issue/revoke options
   - Download/share functionality

## Best Practices

### Performance
- Use `useMemo` for computed values
- Prevent unnecessary re-renders with proper dependency arrays
- Lazy load images and heavy components

### Accessibility
- Use semantic HTML (Card, Tables, etc.)
- Proper label associations in forms
- Keyboard navigation support with Tab key
- Color contrast ratios > 4.5:1 for text

### Responsiveness
- Mobile-first approach with Tailwind
- Test on: 320px (mobile), 768px (tablet), 1024px+ (desktop)
- Use `grid-cols-1 md:grid-cols-2 lg:grid-cols-3` pattern
- Ensure touch targets are at least 44x44px

### Loading States
- Use loading skeletons for data-heavy pages
- Show loading spinners on buttons during submit
- Display empty states with helpful messages
- Animate transitions between states

### Error Handling
- Show error badges and messages clearly
- Use `toast.error()` for Toast notifications
- Display validation errors under form fields
- Provide actionable error messages

## Implementation Checklist

For each remaining page:
- [ ] Add PageHeader with icon and description
- [ ] Create StatCard components for key metrics
- [ ] Apply motion/animation effects
- [ ] Use proper color scheme and gradients
- [ ] Implement responsive grid layout
- [ ] Add loading states
- [ ] Add empty state handling
- [ ] Test on mobile/tablet/desktop
- [ ] Ensure proper spacing and alignment
- [ ] Verify dark/light theme compatibility
- [ ] Check accessibility (keyboard nav, contrast)
- [ ] Test all interactive elements
- [ ] Verify error handling and validation

## Component Import Reference
```typescript
// Layout
import { PageHeader } from '../../components/ui/PageHeader'
import { Card, CardContent, CardHeader, CardTitle, CardFooter } from '../../components/ui/Card'

// Forms & Input
import { Input } from '../../components/ui/Input'
import { Select } from '../../components/ui/Select'
import { Button } from '../../components/ui/Button'

// Data Display
import { Badge } from '../../components/ui/Badge'
import { StatCard } from '../../components/ui/StatCard'
import { Table, TableHead, TableBody, TableRow, TableCell, TableHeaderCell } from '../../components/ui/Table'

// Notifications
import { useToast } from '../../hooks/useToast'

// Animations
import { motion } from 'framer-motion'

// Icons
import { Activity, AlertCircle, Badge, /* etc */ } from 'lucide-react'
```

## Rollout Strategy
1. ✅ Core design system established
2. ✅ Base components updated
3. ✅ Layout shell modernized
4. ✅ Auth pages redesigned
5. ✅ Dashboard pages (Internee, Coach, University) updated
6. → Update remaining feature pages using this guide
7. → QA and testing across all pages
8. → Deploy and monitor for issues

---
Updated: April 16, 2026
Version: 1.0
