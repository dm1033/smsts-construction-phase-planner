# Accessibility Report

## Measures in CAD upgrade

| Requirement | Implementation |
| --- | --- |
| Touch targets ≥44px | Tool buttons / command icons min-h-9–11 |
| Labels / aria | aria-label on icon buttons; tool titles |
| Not colour-only | Zone hatch patterns + text labels |
| Keyboard | V, Del, Ctrl+Z/Y, Esc, Enter finish polyline |
| Focus | Native button focus rings |
| Reduced motion | Existing global CSS prefers-reduced-motion |
| Screen reader | Semantic buttons; props form labels |
| Mobile | Separate tools / plan / props modes |
| Contrast | Dark text on light sky/grass theme |

## Gaps / next

- Full screen-reader canvas description (structured object list exists via selection)  
- High-contrast theme toggle (token-ready, UI toggle deferred)  
- Keyboard-only draw of multi-point polylines (mouse primary)  
