# 0003 — Test Report: ✅ Suite verde

## Backend (9 testes)
create_loan_decrements_book_quantity ✅
loan_due_date_is_14_days ✅
book_with_zero_quantity_cannot_be_loaned ✅
reader_with_max_active_loans_cannot_borrow ✅
return_loan_increments_book_quantity ✅
cannot_return_already_returned_loan ✅
filter_by_status_overdue ✅
filter_by_user_id ✅
loan_status_overdue_calculated_correctly ✅

## Frontend (6 testes)
loading state, loan list render, status badges corretos,
return button logic (active/overdue sim; returned não),
empty state, error state, a11y table name ✅

## Total acumulado: 42 backend + 23 frontend = 65 testes ✅
