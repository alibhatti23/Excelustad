// Generated from the tutorial workbooks
window.COURSE = [
 {
  "file": "01_Beginner.xlsx",
  "title": "01 Beginner",
  "intro": "Start here if you are new to Excel. 8 lessons: basic math, SUM, AVERAGE, MIN/MAX, COUNT, and the Sort, Filter, Remove Duplicates and Flash Fill tools.",
  "lessons": [
   {
    "title": "1. Basic Math: + − × ÷",
    "level": "Beginner",
    "learn": "Typing your first formulas, cell references, order of operations",
    "what": "Every formula in Excel starts with an equals sign (=). You can do math with numbers (=5+3) or, better, with cell references (=C23+C24). With references, the answer updates by itself when the data changes. Operators: + add, - subtract, * multiply, / divide, ^ power. Excel follows BODMAS: brackets first, then × ÷, then + −.",
    "urdu": "Har formula '=' se shuru hota hai. Number ki jagah cell ka address (jaise C23) likho, taake data badle to jawab khud badal jaye.",
    "syntax": "=C23+C24     =C27-C25     =C23*D23     =C27/4     =(C23+C24)*2",
    "tasks": 6
   },
   {
    "title": "2. SUM: add a whole range",
    "level": "Beginner",
    "learn": "Adding many cells at once, AutoSum (Alt + =)",
    "what": "SUM adds all the numbers in a range. A range is written as FirstCell:LastCell, e.g. G23:G34 means every cell from G23 down to G34. Text and empty cells are ignored. Quick way: select the cell below a column and press Alt + = (AutoSum).",
    "urdu": "Bohat saare numbers ka total chahiye? =SUM(pehla cell:aakhri cell) likho.",
    "syntax": "=SUM(number1, [number2], ...)",
    "tasks": 4
   },
   {
    "title": "3. AVERAGE",
    "level": "Beginner",
    "learn": "Finding the mean of numbers",
    "what": "AVERAGE adds the numbers and divides by how many numbers there are. Empty cells and text are skipped (they do NOT count as zero).",
    "urdu": "Average = total ÷ ginti. Excel yeh khud kar deta hai =AVERAGE(range) se.",
    "syntax": "=AVERAGE(number1, [number2], ...)",
    "tasks": 4
   },
   {
    "title": "4. MIN & MAX",
    "level": "Beginner",
    "learn": "Smallest and largest values, latest and earliest dates",
    "what": "MAX returns the largest number in a range, MIN the smallest. Dates are numbers in Excel, so MAX of dates gives the latest date and MIN the earliest.",
    "urdu": "Sab se bara number = MAX, sab se chhota = MIN.",
    "syntax": "=MAX(number1, ...)        =MIN(number1, ...)",
    "tasks": 4
   },
   {
    "title": "5. COUNT, COUNTA, COUNTBLANK",
    "level": "Beginner",
    "learn": "Counting numbers, filled cells and empty cells",
    "what": "COUNT counts cells that contain NUMBERS. COUNTA counts cells that are NOT EMPTY (numbers, text, anything). COUNTBLANK counts EMPTY cells. Notice Noor's age is the text 'N/A': COUNT skips it but COUNTA counts it.",
    "urdu": "COUNT sirf numbers ginta hai, COUNTA har bhara hua cell, aur COUNTBLANK khaali cells.",
    "syntax": "=COUNT(range)     =COUNTA(range)     =COUNTBLANK(range)",
    "tasks": 4
   },
   {
    "title": "6. Sort & Filter (tool)",
    "level": "Beginner",
    "learn": "Sorting data and filtering rows",
    "what": "Sort puts rows in order (A→Z, smallest→largest). Filter hides rows you do not need so you only see, e.g., the North region. Both are on the Data tab. Always select a cell INSIDE the table first so Excel picks the whole table.",
    "urdu": "Sort = tarteeb dena, Filter = sirf woh rows dikhana jo chahiye.",
    "syntax": "Data tab → Sort   |   Data tab → Filter (Ctrl + Shift + L)",
    "tasks": 3
   },
   {
    "title": "7. Remove Duplicates (tool)",
    "level": "Beginner",
    "learn": "Cleaning repeated rows",
    "what": "Remove Duplicates deletes rows that appear more than once, keeping the first copy. You choose which columns decide what a 'duplicate' is.",
    "urdu": "Ek hi row baar baar likhi ho to Remove Duplicates se extra copies hat jati hain.",
    "syntax": "Data tab → Data Tools → Remove Duplicates",
    "tasks": 2
   },
   {
    "title": "8. Flash Fill (Ctrl + E)",
    "level": "Beginner",
    "learn": "Letting Excel copy a pattern for you",
    "what": "Flash Fill learns from an example. Type what you want in the first row, press Ctrl + E, and Excel fills the rest following your pattern. Great for splitting names or building emails, with no formula.",
    "urdu": "Pehli row mein khud likho, phir Ctrl + E dabao: Excel baaki khud bhar dega.",
    "syntax": "Type 1 example → select the next cell down → Ctrl + E   (or Data → Flash Fill)",
    "tasks": 2
   }
  ],
  "kb": 42
 },
 {
  "file": "02_Intermediate_Conditions.xlsx",
  "title": "02 Conditions & Logic",
  "intro": "Make Excel think! IF, nested IF/IFS, AND/OR, COUNTIF, SUMIF, AVERAGEIF, SUMIFS/COUNTIFS, MAXIFS/MINIFS, ISBLANK and Conditional Formatting.",
  "lessons": [
   {
    "title": "1. IF: make a decision",
    "level": "Intermediate",
    "learn": "Pass/Fail style logic",
    "what": "IF checks a condition. If it is TRUE it returns one value, if FALSE another. Comparison signs: =  >  <  >=  <=  <> (not equal). Text results must be in \"double quotes\".",
    "urdu": "IF ka matlab 'agar'. Agar shart poori ho to yeh, warna woh.",
    "syntax": "=IF(logical_test, value_if_true, value_if_false)",
    "tasks": 5
   },
   {
    "title": "2. Nested IF & IFS: many outcomes",
    "level": "Intermediate",
    "learn": "Grades A/B/C/F",
    "what": "When there are more than two outcomes, put an IF inside another IF. Excel checks from left to right and stops at the first TRUE. Excel 2019+ also has IFS, which is easier to read.",
    "urdu": "Do se zyada nateeje? IF ke andar IF lagao: A, B, C, F grade jaisa.",
    "syntax": "=IF(test1, val1, IF(test2, val2, IF(test3, val3, else)))     =IFS(test1,val1, test2,val2, TRUE,else)",
    "tasks": 4
   },
   {
    "title": "3. AND / OR: combine conditions",
    "level": "Intermediate",
    "learn": "Multiple conditions in one test",
    "what": "AND returns TRUE only if ALL conditions are true. OR returns TRUE if AT LEAST ONE is true. They are usually used inside IF.",
    "urdu": "AND = sab shartein poori hon. OR = koi ek shart bhi poori ho jaye.",
    "syntax": "=AND(cond1, cond2, ...)     =OR(cond1, cond2, ...)     =IF(AND(...), \"Yes\", \"No\")",
    "tasks": 5
   },
   {
    "title": "4. COUNTIF: count with a condition",
    "level": "Intermediate",
    "learn": "Counting rows that match one rule",
    "what": "COUNTIF counts the cells in a range that meet one condition, e.g. how many orders are from the North region, or how many have Qty more than 5.",
    "urdu": "Sirf woh cells gino jo shart poori karein.",
    "syntax": "=COUNTIF(range, criteria)",
    "tasks": 5
   },
   {
    "title": "5. SUMIF: add with a condition",
    "level": "Intermediate",
    "learn": "Totals for one region, product or person",
    "what": "SUMIF adds numbers only for rows that match a condition. Example: total sales for the North region only. It checks one column (range) and adds another column (sum_range).",
    "urdu": "Sirf un rows ka total jo shart poori karein, jaise sirf North ka total.",
    "syntax": "=SUMIF(range, criteria, [sum_range])",
    "tasks": 5
   },
   {
    "title": "6. AVERAGEIF",
    "level": "Intermediate",
    "learn": "Average for one group",
    "what": "AVERAGEIF works like SUMIF but returns the average of matching rows.",
    "urdu": "Sirf ek group (jaise Laptop) ka average.",
    "syntax": "=AVERAGEIF(range, criteria, [average_range])",
    "tasks": 3
   },
   {
    "title": "7. SUMIFS & COUNTIFS: many conditions",
    "level": "Intermediate",
    "learn": "Totals/counts with 2+ rules, date ranges",
    "what": "SUMIFS and COUNTIFS allow MANY conditions (all must be true). Note: in SUMIFS the sum_range comes FIRST. Great for 'North AND Monitor' or 'between two dates'.",
    "urdu": "Ek se zyada shartein? SUMIFS / COUNTIFS. Yaad rakho SUMIFS mein jodne wala column pehle aata hai.",
    "syntax": "=SUMIFS(sum_range, range1, crit1, range2, crit2, ...)     =COUNTIFS(range1, crit1, range2, crit2, ...)",
    "tasks": 4
   },
   {
    "title": "8. MAXIFS & MINIFS",
    "level": "Intermediate",
    "learn": "Highest/lowest within a group",
    "what": "MAXIFS returns the largest value among rows that match conditions; MINIFS the smallest. Available in Excel 2019 and Microsoft 365.",
    "urdu": "Kisi ek group mein sab se zyada ya sab se kam, jaise IT ki sab se zyada salary.",
    "syntax": "=MAXIFS(max_range, range1, crit1, ...)     =MINIFS(min_range, range1, crit1, ...)",
    "tasks": 3
   },
   {
    "title": "9. ISBLANK & IS-functions",
    "level": "Intermediate",
    "learn": "Testing for empty cells, numbers and text",
    "what": "ISBLANK returns TRUE if a cell is empty. Its family: ISNUMBER, ISTEXT, ISERROR. They are very useful inside IF to show 'Pending' or 'Done'.",
    "urdu": "Cell khaali hai? ISBLANK se pata karo, phir IF se 'Pending' ya 'Done' likho.",
    "syntax": "=ISBLANK(value)     =ISNUMBER(value)     =ISTEXT(value)",
    "tasks": 4
   },
   {
    "title": "10. Conditional Formatting (tool)",
    "level": "Intermediate",
    "learn": "Colouring cells automatically",
    "what": "Conditional Formatting changes a cell's colour automatically based on its value: red for low marks, green bars for big numbers, and so on. Find it on Home → Conditional Formatting. Tick each task as Done when you finish it.",
    "urdu": "Value ke hisaab se cell ka rang khud badle, jaise fail marks laal.",
    "syntax": "Home tab → Conditional Formatting → Highlight Cells Rules / Data Bars / Color Scales / New Rule",
    "tasks": 4
   }
  ],
  "kb": 51
 },
 {
  "file": "03_Lookup_Functions.xlsx",
  "title": "03 Lookup Functions",
  "intro": "Find information in tables like a pro: VLOOKUP, HLOOKUP, INDEX, MATCH, INDEX+MATCH, XLOOKUP and IFERROR.",
  "lessons": [
   {
    "title": "1. VLOOKUP",
    "level": "Intermediate",
    "learn": "Finding a value in a table by its ID",
    "what": "VLOOKUP searches for a value in the FIRST column of a table and returns a value from another column in the same row. Think of your phone contacts: you search a name and get the number. Always use 0 (FALSE) as the last argument for an exact match.",
    "urdu": "ID do, poori row mein se jo column chahiye uski value lo. Aakhri argument hamesha 0 rakho.",
    "syntax": "=VLOOKUP(lookup_value, table_array, col_index_num, [range_lookup])",
    "tasks": 5
   },
   {
    "title": "2. HLOOKUP",
    "level": "Intermediate",
    "learn": "Lookup in a horizontal table",
    "what": "HLOOKUP is VLOOKUP turned sideways: it searches the FIRST ROW and returns a value from a row below.",
    "urdu": "Jab data aarha (horizontal) ho, to HLOOKUP: pehli row mein dhoondo, neeche wali row se value lo.",
    "syntax": "=HLOOKUP(lookup_value, table_array, row_index_num, [range_lookup])",
    "tasks": 4
   },
   {
    "title": "3. INDEX",
    "level": "Advanced",
    "learn": "Get a value by its position",
    "what": "INDEX returns the value at a given position in a range: 'give me the 4th item' or 'row 7, column 5'.",
    "urdu": "INDEX ko number do (kaun si row / column), woh us jagah ki value dega.",
    "syntax": "=INDEX(array, row_num, [column_num])",
    "tasks": 3
   },
   {
    "title": "4. MATCH",
    "level": "Advanced",
    "learn": "Find the position of a value",
    "what": "MATCH tells you the POSITION (number) of a value in a list. MATCH(\"Hina Raza\", names, 0) returns 6 because she is the 6th name. Use 0 for an exact match.",
    "urdu": "MATCH batata hai cheez list mein kaun se number par hai.",
    "syntax": "=MATCH(lookup_value, lookup_array, [match_type])",
    "tasks": 4
   },
   {
    "title": "5. INDEX + MATCH: the power combo",
    "level": "Advanced",
    "learn": "Flexible lookups, left lookups",
    "what": "Put MATCH inside INDEX: MATCH finds the row number and INDEX returns the value from any column you like. Unlike VLOOKUP it can look LEFT, and it does not break when you insert columns.",
    "urdu": "MATCH row dhoondta hai, INDEX us row se value nikalta hai. VLOOKUP se zyada taqatwar.",
    "syntax": "=INDEX(return_column, MATCH(lookup_value, lookup_column, 0))",
    "tasks": 4
   },
   {
    "title": "6. XLOOKUP (Excel 2021 / 365)",
    "level": "Advanced",
    "learn": "The modern lookup",
    "what": "XLOOKUP replaces VLOOKUP and INDEX/MATCH: you give the value, the column to search and the column to return. It is exact by default, can look left, and has a built-in 'if not found' message. Needs Excel 2021 or Microsoft 365.",
    "urdu": "Naya aur sab se aasaan lookup: kya dhoondna hai, kahan dhoondna hai, kahan se jawab lena hai.",
    "syntax": "=XLOOKUP(lookup_value, lookup_array, return_array, [if_not_found])",
    "tasks": 4
   },
   {
    "title": "7. IFERROR: hide ugly errors",
    "level": "Intermediate",
    "learn": "Replacing #N/A, #DIV/0! with friendly text",
    "what": "IFERROR shows your own value instead of an error like #N/A or #DIV/0!. If the formula works, its normal result is shown.",
    "urdu": "Formula error de to uski jagah apna message dikhao, jaise 'Not found'.",
    "syntax": "=IFERROR(value, value_if_error)",
    "tasks": 3
   }
  ],
  "kb": 38
 },
 {
  "file": "04_Text_Functions.xlsx",
  "title": "04 Text Functions",
  "intro": "Clean and reshape text: LEFT/RIGHT/MID, LEN, FIND/SEARCH, SUBSTITUTE, TRIM, UPPER/LOWER/PROPER, joining text, TEXT, VALUE and Text to Columns.",
  "lessons": [
   {
    "title": "1. LEFT, RIGHT, MID",
    "level": "Intermediate",
    "learn": "Cutting parts out of text",
    "what": "LEFT takes characters from the start of text, RIGHT from the end, and MID from the middle (you give the start position). Perfect for product codes like PK-LHR-1001.",
    "urdu": "Text ka pehla hissa LEFT, aakhri hissa RIGHT, beech ka hissa MID.",
    "syntax": "=LEFT(text, num_chars)     =RIGHT(text, num_chars)     =MID(text, start_num, num_chars)",
    "tasks": 4
   },
   {
    "title": "2. LEN: count characters",
    "level": "Intermediate",
    "learn": "Length of text, password checks",
    "what": "LEN counts the characters in a cell, including spaces.",
    "urdu": "Text mein kitne harf hain (spaces bhi gine jate hain)?",
    "syntax": "=LEN(text)",
    "tasks": 4
   },
   {
    "title": "3. FIND & SEARCH",
    "level": "Intermediate",
    "learn": "Position of a character; splitting emails",
    "what": "FIND and SEARCH return the position of text inside other text. FIND is case-sensitive; SEARCH is not and allows wildcards. Combine with LEFT/MID to split emails.",
    "urdu": "Koi harf ya lafz kis number par hai? FIND (capital/small ka farq) ya SEARCH (koi farq nahi).",
    "syntax": "=FIND(find_text, within_text, [start_num])     =SEARCH(find_text, within_text, [start_num])",
    "tasks": 4
   },
   {
    "title": "4. SUBSTITUTE & REPLACE",
    "level": "Intermediate",
    "learn": "Replacing text inside a cell",
    "what": "SUBSTITUTE swaps one piece of text for another inside a cell: remove dashes, change words, etc. A clever trick: LEN(text) − LEN(SUBSTITUTE(text, \",\", \"\")) counts the commas.",
    "urdu": "Text ke andar kisi lafz ko doosre se badlo, ya hata do (\"\" se).",
    "syntax": "=SUBSTITUTE(text, old_text, new_text, [instance_num])",
    "tasks": 4
   },
   {
    "title": "5. TRIM: clean extra spaces",
    "level": "Intermediate",
    "learn": "Removing unwanted spaces",
    "what": "TRIM removes spaces at the start and end and turns double spaces in the middle into single ones. Very useful for data copied from websites or other software.",
    "urdu": "Faltu spaces saaf karo: shuru, aakhir aur beech ke double spaces.",
    "syntax": "=TRIM(text)",
    "tasks": 4
   },
   {
    "title": "6. UPPER, LOWER, PROPER",
    "level": "Beginner",
    "learn": "Changing letter case",
    "what": "UPPER makes all letters capital, LOWER makes them small, and PROPER capitalises the first letter of each word, which is perfect for names.",
    "urdu": "Capital (UPPER), small (LOWER), ya har lafz ka pehla harf capital (PROPER).",
    "syntax": "=UPPER(text)     =LOWER(text)     =PROPER(text)",
    "tasks": 3
   },
   {
    "title": "7. Joining text: &, CONCAT, TEXTJOIN",
    "level": "Intermediate",
    "learn": "Combining cells into one",
    "what": "Use the & sign to join text: =B23&\" \"&C23. CONCATENATE/CONCAT do the same as a function. TEXTJOIN joins a whole range with a separator and can skip blanks.",
    "urdu": "Do ya zyada cells ko jodna: & sab se aasaan tareeqa hai.",
    "syntax": "=B23&\" \"&C23     =CONCAT(text1, text2, ...)     =TEXTJOIN(delimiter, ignore_empty, range)",
    "tasks": 4
   },
   {
    "title": "8. TEXT: format numbers and dates",
    "level": "Intermediate",
    "learn": "Day names, thousands separators, %",
    "what": "TEXT converts a number or date into text with a format you choose: day name, month name, 1,234.50, 26%, and so on. Very handy when joining numbers into sentences.",
    "urdu": "Number ya date ko apni marzi ke format mein text banao, jaise 'Sunday' ya '1,234.50'.",
    "syntax": "=TEXT(value, format_text)",
    "tasks": 4
   },
   {
    "title": "9. VALUE: text → number",
    "level": "Intermediate",
    "learn": "Fixing numbers stored as text",
    "what": "VALUE converts text that looks like a number into a real number so you can calculate with it. Numbers stored as text usually sit on the LEFT of the cell with a small green triangle.",
    "urdu": "Jo number text ki shakal mein hai, usay asli number banao.",
    "syntax": "=VALUE(text)",
    "tasks": 3
   },
   {
    "title": "10. Text to Columns (tool)",
    "level": "Beginner",
    "learn": "Splitting one column into many",
    "what": "Text to Columns splits text in one column into several columns using a separator such as a comma or a space. Find it on the Data tab.",
    "urdu": "Ek column ke text ko comma ya space par kaat kar alag columns mein daalo.",
    "syntax": "Data tab → Data Tools → Text to Columns",
    "tasks": 1
   }
  ],
  "kb": 44
 },
 {
  "file": "05_Date_Functions.xlsx",
  "title": "05 Date Functions",
  "intro": "Work with dates: DAY/MONTH/YEAR, DATE, WEEKDAY, EOMONTH/EDATE, DATEDIF, NETWORKDAYS and TODAY.",
  "lessons": [
   {
    "title": "1. DAY, MONTH, YEAR",
    "level": "Intermediate",
    "learn": "Pulling parts out of a date",
    "what": "In Excel a date is really a number (days since 1-Jan-1900), shown in a date format. DAY, MONTH and YEAR pull out each part as a number.",
    "urdu": "Date mein se din, mahina ya saal alag nikalo.",
    "syntax": "=DAY(date)     =MONTH(date)     =YEAR(date)",
    "tasks": 4
   },
   {
    "title": "2. DATE: build a date",
    "level": "Intermediate",
    "learn": "Making dates from year/month/day; adding months",
    "what": "DATE builds a real date from a year, month and day. It is smart: month 13 becomes January of the next year. Use it to add months or find the first day of a month.",
    "urdu": "Saal, mahina, din do, DATE poori date bana dega.",
    "syntax": "=DATE(year, month, day)",
    "tasks": 3
   },
   {
    "title": "3. WEEKDAY",
    "level": "Intermediate",
    "learn": "Which day of the week; weekend checks",
    "what": "WEEKDAY returns the day of the week as a number. With return_type 2, Monday = 1 ... Sunday = 7, which makes weekend checks easy (>5).",
    "urdu": "Hafte ka kaun sa din hai? Number mein batata hai.",
    "syntax": "=WEEKDAY(date, [return_type])",
    "tasks": 3
   },
   {
    "title": "4. EOMONTH & EDATE",
    "level": "Intermediate",
    "learn": "Month-end dates, days in a month",
    "what": "EOMONTH returns the last day of a month, a number of months away. EDATE returns the same day N months later. Great for due dates and billing.",
    "urdu": "Mahine ki aakhri tareekh EOMONTH se. EDATE se X mahine baad ki date.",
    "syntax": "=EOMONTH(start_date, months)     =EDATE(start_date, months)",
    "tasks": 4
   },
   {
    "title": "5. Date differences: DATEDIF, NETWORKDAYS, TODAY",
    "level": "Intermediate",
    "learn": "Age, days between dates, working days",
    "what": "Subtract two dates to get the days between them. DATEDIF gives complete years (\"y\"), months (\"m\") or days (\"d\"). NETWORKDAYS counts working days (Mon-Fri). TODAY() always returns today's date.",
    "urdu": "Do dates ka farq: din, mahine, saal. Umar nikaalni ho to DATEDIF.",
    "syntax": "=end-start     =DATEDIF(start, end, \"y\")     =NETWORKDAYS(start, end)     =TODAY()",
    "tasks": 4
   }
  ],
  "kb": 27
 },
 {
  "file": "06_Advanced.xlsx",
  "title": "06 Advanced",
  "intro": "Level up: SUMPRODUCT, wildcards, rounding, Pivot Tables and the modern dynamic array functions UNIQUE / SORT / FILTER.",
  "lessons": [
   {
    "title": "1. SUMPRODUCT",
    "level": "Advanced",
    "learn": "Multiply and add in one step; multi-condition maths",
    "what": "SUMPRODUCT multiplies ranges row by row and adds the results. Qty × Price for every row, then the total, in ONE formula. With conditions like (E23:E34=\"North\") it becomes a super-flexible SUMIFS.",
    "urdu": "Har row mein guna (×) karo aur sab jod do, ek hi formula mein.",
    "syntax": "=SUMPRODUCT(array1, [array2], ...)     =SUMPRODUCT((condition)*range1*range2)",
    "tasks": 4
   },
   {
    "title": "2. Wildcards: * and ?",
    "level": "Advanced",
    "learn": "Partial matches in COUNTIF/SUMIF/VLOOKUP",
    "what": "Wildcards let you match part of a text. * means 'any number of characters' and ? means 'exactly one character'. They work in COUNTIF, SUMIF, VLOOKUP, MATCH and more.",
    "urdu": "* = kuch bhi (kitne bhi harf), ? = sirf ek harf. Adhoora naam dhoondne ke liye.",
    "syntax": "\"A*\" starts with A     \"*ali*\" contains ali     \"*Ali\" ends with Ali     \"E0?\" E0 + one character",
    "tasks": 4
   },
   {
    "title": "3. ROUND, ROUNDUP, ROUNDDOWN",
    "level": "Intermediate",
    "learn": "Controlling decimals",
    "what": "ROUND rounds a number to a given number of digits. ROUNDUP always goes up, ROUNDDOWN always goes down. A negative digit count rounds to tens/hundreds.",
    "urdu": "Decimal kam karna: ROUND (normal), ROUNDUP (hamesha upar), ROUNDDOWN (hamesha neeche).",
    "syntax": "=ROUND(number, num_digits)     =ROUNDUP(...)     =ROUNDDOWN(...)",
    "tasks": 4
   },
   {
    "title": "4. Pivot Tables (tool)",
    "level": "Intermediate",
    "learn": "Summarising data in seconds",
    "what": "A Pivot Table summarises a big table by dragging fields: total sales by region, count of orders per product, and so on, with no formulas. Insert → PivotTable. Build one, then answer the questions from your pivot.",
    "urdu": "Bina formula ke bara data ka khulasa: drag & drop se region-wise ya product-wise total.",
    "syntax": "Insert tab → PivotTable → New Worksheet → drag fields to Rows / Values",
    "tasks": 4
   },
   {
    "title": "5. UNIQUE, SORT, FILTER (Excel 365)",
    "level": "Advanced",
    "learn": "Modern formulas that spill",
    "what": "Microsoft 365 has 'dynamic array' formulas that return MANY results which spill into the cells below: UNIQUE (remove duplicates), SORT (sort), FILTER (rows that match). Write them in an empty area such as K35 to see the spill, then answer the tasks.",
    "urdu": "Naye Excel ke formulas jo ek se zyada jawab neeche phaila dete hain (spill).",
    "syntax": "=UNIQUE(array)     =SORT(array, [sort_index], [order])     =FILTER(array, include, [if_empty])",
    "tasks": 4
   }
  ],
  "kb": 32
 },
 {
  "file": "07_Financial_Functions.xlsx",
  "title": "07 Financial Functions",
  "intro": "Money maths: PMT installments, IPMT/PPMT split, PV/FV savings, plus a ready-made Loan Calculator with a full amortization schedule.",
  "lessons": [
   {
    "title": "1. PMT: monthly installment",
    "level": "Advanced",
    "learn": "Loan / car / house installment",
    "what": "PMT calculates the fixed payment for a loan. Because payments are monthly, divide the annual rate by 12 and multiply years by 12. Put a minus sign before the loan amount to get a positive answer.",
    "urdu": "Qarz ki mahana qist kitni banegi? Saalana rate ÷ 12, saal × 12.",
    "syntax": "=PMT(rate, nper, pv, [fv], [type])",
    "tasks": 3
   },
   {
    "title": "2. IPMT & PPMT: interest vs principal",
    "level": "Advanced",
    "learn": "Split each installment",
    "what": "Each installment has two parts: interest (IPMT) and principal (PPMT). In the beginning most of it is interest. IPMT + PPMT = PMT.",
    "urdu": "Har qist mein kitna sood (interest) hai aur kitna asal raqam (principal)?",
    "syntax": "=IPMT(rate, per, nper, pv)     =PPMT(rate, per, nper, pv)",
    "tasks": 3
   },
   {
    "title": "3. PV & FV: present and future value",
    "level": "Advanced",
    "learn": "Savings growth and affordable loans",
    "what": "FV tells you how much your savings will grow to. PV tells you what a stream of future payments is worth today, e.g. how big a loan you can afford for a given installment.",
    "urdu": "FV: bachat kitni ho jayegi. PV: aaj ke hisaab se kitna qarz utha sakte ho.",
    "syntax": "=FV(rate, nper, pmt, [pv])     =PV(rate, nper, pmt, [fv])",
    "tasks": 3
   }
  ],
  "kb": 43
 },
 {
  "file": "08_Final_Practice_Test.xlsx",
  "title": "08 Final Test",
  "intro": "One sheet, 15 questions covering the whole course. The progress bar on this Index shows your score.",
  "lessons": [
   {
    "title": "🏆 Final Practice Test: 15 mixed questions",
    "level": "Mixed",
    "learn": "Test everything you learned",
    "what": "This test mixes everything from the course. No hints in the explanation: use the Hint column only if you are stuck. Your score is on the Index sheet. Aim for 15/15!",
    "urdu": "Sab kuch mila jula. Pehle khud try karo, phir hint dekho.",
    "syntax": "Use any function you like: there is often more than one correct formula.",
    "tasks": 15
   }
  ],
  "kb": 17
 },
 {
  "file": "09_Extra_Topics.xlsx",
  "title": "09 Extra Topics",
  "intro": "Everything else: TEXTBEFORE/TEXTAFTER, TEXTSPLIT, FORMULATEXT, LET, LAMBDA, SEQUENCE/RANDARRAY, SORTBY, VSTACK/HSTACK, CHOOSEROWS/TOCOL, Advanced Filter, Power Query, your first VBA macro, and GPA/BMI/Weighted Average calculators, plus a 'Ready Lists' sheet.",
  "lessons": [
   {
    "title": "1. TEXTBEFORE & TEXTAFTER (365)",
    "level": "Intermediate",
    "learn": "Split text around a delimiter, the easy way",
    "what": "TEXTBEFORE returns the text before a delimiter and TEXTAFTER the text after it. They replace long LEFT/FIND and MID/FIND formulas. Needs Microsoft 365 (some also work in Excel 2021/2024). If you see #NAME?, use the free Excel for the web (office.com), or use the classic formula shown in the Solutions sheet.",
    "urdu": "Kisi nishaan (jaise @ ya space) se pehle wala hissa TEXTBEFORE, baad wala TEXTAFTER.",
    "syntax": "=TEXTBEFORE(text, delimiter, [instance_num])     =TEXTAFTER(text, delimiter, [instance_num])",
    "tasks": 4
   },
   {
    "title": "2. TEXTSPLIT (365)",
    "level": "Intermediate",
    "learn": "Split one cell into many cells with a formula",
    "what": "TEXTSPLIT splits text into columns (and/or rows) at a delimiter. The result spills into neighbouring cells. It is the formula version of Text to Columns, so it updates when the text changes. Needs Microsoft 365 (some also work in Excel 2021/2024). If you see #NAME?, use the free Excel for the web (office.com), or use the classic formula shown in the Solutions sheet.",
    "urdu": "Ek cell ka text comma ya space par tod kar alag cells mein phaila deta hai.",
    "syntax": "=TEXTSPLIT(text, col_delimiter, [row_delimiter], [ignore_empty])",
    "tasks": 3
   },
   {
    "title": "3. FORMULATEXT & ISFORMULA",
    "level": "Intermediate",
    "learn": "Show and test formulas",
    "what": "FORMULATEXT shows the formula inside another cell as text, which is great for documenting your work. ISFORMULA tells you if a cell holds a formula (TRUE) or a typed value (FALSE).",
    "urdu": "Kisi cell ka formula text ki shakal mein dikhao. ISFORMULA batata hai cell mein formula hai ya nahi.",
    "syntax": "=FORMULATEXT(reference)     =ISFORMULA(reference)",
    "tasks": 3
   },
   {
    "title": "4. LET: name parts of a formula (365)",
    "level": "Advanced",
    "learn": "Cleaner, faster formulas with variables",
    "what": "LET lets you give a name to a calculation and reuse it inside the same formula. It makes long formulas readable and calculates repeated parts only once. Needs Microsoft 365 (some also work in Excel 2021/2024). If you see #NAME?, use the free Excel for the web (office.com), or use the classic formula shown in the Solutions sheet.",
    "urdu": "Formula ke andar kisi hisse ko naam do (jaise total) aur baar baar use karo.",
    "syntax": "=LET(name1, value1, [name2, value2, ...], calculation)",
    "tasks": 3
   },
   {
    "title": "5. LAMBDA: make your own function (365)",
    "level": "Advanced",
    "learn": "Custom reusable functions",
    "what": "LAMBDA creates your own function. Test it by putting the values in brackets right after it: =LAMBDA(x, x*2)(5). To reuse it everywhere, save it in Formulas → Name Manager → New, with a name like DOUBLE, then use =DOUBLE(5). Needs Microsoft 365 (some also work in Excel 2021/2024). If you see #NAME?, use the free Excel for the web (office.com), or use the classic formula shown in the Solutions sheet.",
    "urdu": "Apna khud ka function banao, Name Manager mein naam do aur poori file mein use karo.",
    "syntax": "=LAMBDA(parameter1, [parameter2, ...], calculation)(values)",
    "tasks": 3
   },
   {
    "title": "6. SEQUENCE & RANDARRAY (365)",
    "level": "Advanced",
    "learn": "Generate lists of numbers",
    "what": "SEQUENCE creates a list of numbers (1,2,3...) of any size and step. RANDARRAY creates random numbers. Both spill. Needs Microsoft 365 (some also work in Excel 2021/2024). If you see #NAME?, use the free Excel for the web (office.com), or use the classic formula shown in the Solutions sheet.",
    "urdu": "SEQUENCE khud ginti bana deta hai (1,2,3...). RANDARRAY random numbers.",
    "syntax": "=SEQUENCE(rows, [columns], [start], [step])     =RANDARRAY([rows], [columns], [min], [max], [whole_number])",
    "tasks": 4
   },
   {
    "title": "7. SORTBY (365)",
    "level": "Advanced",
    "learn": "Sort a list by another column",
    "what": "SORTBY sorts one range using the values of another range: for example, names sorted by salary, without showing the salary column. Needs Microsoft 365 (some also work in Excel 2021/2024). If you see #NAME?, use the free Excel for the web (office.com), or use the classic formula shown in the Solutions sheet.",
    "urdu": "Ek column ko doosre column ki values ke hisaab se tarteeb do.",
    "syntax": "=SORTBY(array, by_array1, [sort_order1], ...)",
    "tasks": 3
   },
   {
    "title": "8. VSTACK & HSTACK (365)",
    "level": "Advanced",
    "learn": "Stack ranges on top of / next to each other",
    "what": "VSTACK puts ranges one below another (great for combining lists from several sheets). HSTACK puts them side by side. Needs Microsoft 365 (some also work in Excel 2021/2024). If you see #NAME?, use the free Excel for the web (office.com), or use the classic formula shown in the Solutions sheet.",
    "urdu": "VSTACK do lists ko upar-neeche jodta hai, HSTACK saath saath.",
    "syntax": "=VSTACK(array1, [array2], ...)     =HSTACK(array1, [array2], ...)",
    "tasks": 3
   },
   {
    "title": "9. CHOOSEROWS, CHOOSECOLS, TOROW, TOCOL (365)",
    "level": "Advanced",
    "learn": "Pick rows/columns, reshape ranges",
    "what": "CHOOSEROWS and CHOOSECOLS pick specific rows or columns from a range. TOROW and TOCOL flatten a block into a single row or column. Needs Microsoft 365 (some also work in Excel 2021/2024). If you see #NAME?, use the free Excel for the web (office.com), or use the classic formula shown in the Solutions sheet.",
    "urdu": "Range mein se sirf chuni hui rows/columns lo, ya poori range ko ek line bana do.",
    "syntax": "=CHOOSEROWS(array, row1, ...)   =CHOOSECOLS(array, col1, ...)   =TOROW(array)   =TOCOL(array)",
    "tasks": 4
   },
   {
    "title": "10. Advanced Filter (tool)",
    "level": "Advanced",
    "learn": "Filter with AND/OR criteria and copy results",
    "what": "Advanced Filter uses a small 'criteria range' that you type yourself. Conditions on the SAME row mean AND, conditions on DIFFERENT rows mean OR. It can copy the result to another place.",
    "urdu": "Apni shartein ek chhoti table mein likho, Advanced Filter sirf matching rows nikaal dega.",
    "syntax": "Data tab → Sort & Filter → Advanced",
    "tasks": 3
   },
   {
    "title": "11. Power Query: Unpivot columns (tool)",
    "level": "Advanced",
    "learn": "Turn a wide table into a long table",
    "what": "Power Query (Data → Get & Transform) cleans and reshapes data with recorded steps you can refresh. 'Unpivot' turns month columns into rows (Product | Month | Sales), the shape Pivot Tables love.",
    "urdu": "Power Query data saaf karne ka tool hai. Unpivot: mahinon ke columns ko rows bana deta hai.",
    "syntax": "Data tab → From Table/Range → (Power Query Editor) → Transform → Unpivot Columns",
    "tasks": 3
   },
   {
    "title": "12. Power Query: Column from Examples & Combine files",
    "level": "Advanced",
    "learn": "Build columns by example; merge many workbooks",
    "what": "'Column From Examples' works like Flash Fill inside Power Query: type a few results and it writes the formula. 'Get Data → From Folder' combines every file in a folder (e.g. 12 monthly reports) into one table.",
    "urdu": "Example likho, Power Query khud formula bana dega. Folder ki saari files ek table mein jod do.",
    "syntax": "Power Query Editor → Add Column → Column From Examples   |   Data → Get Data → From File → From Folder",
    "tasks": 3
   },
   {
    "title": "13. VBA: run your first macro (tool)",
    "level": "Advanced",
    "learn": "Automating Excel with code",
    "what": "VBA (Visual Basic for Applications) lets you automate Excel with small programs called macros. Open the editor with Alt + F11. The file must be saved as .xlsm (Macro-Enabled Workbook) to keep macros. If the Developer tab is missing: File → Options → Customize Ribbon → tick Developer.",
    "urdu": "Macro chhota sa program hai jo kaam khud kar deta hai. Alt + F11 se editor khulta hai.",
    "syntax": "Sub MacroName()  ...code...  End Sub",
    "tasks": 3
   },
   {
    "title": "14. GPA Calculator",
    "level": "Intermediate",
    "learn": "Lookup + weighted average in a real tool",
    "what": "GPA = total of (credit hours × grade points) ÷ total credit hours. Grade points come from the small grade table on the right (F:G), so we look them up, then do a weighted average.",
    "urdu": "Har course ke grade points × credit hours, sab ka total ÷ total credit hours = GPA.",
    "syntax": "=VLOOKUP(grade, F23:G27, 2, 0)     =SUMPRODUCT(credits, points) / SUM(credits)",
    "tasks": 4
   },
   {
    "title": "15. BMI Calculator",
    "level": "Beginner",
    "learn": "Formula + IF categories",
    "what": "BMI = weight (kg) ÷ height (m)². Height is in cm, so divide by 100 first. Categories: below 18.5 Underweight, below 25 Normal, below 30 Overweight, otherwise Obese. (For practice only, not medical advice.)",
    "urdu": "BMI = wazan ÷ (qad meter mein)². Phir IF se category.",
    "syntax": "=C23/(D23/100)^2",
    "tasks": 4
   },
   {
    "title": "16. Weighted Average",
    "level": "Intermediate",
    "learn": "When some items count more than others",
    "what": "A weighted average gives more importance to some values. Final exam 40% counts more than a quiz worth 10%. Formula: SUMPRODUCT(weights, scores) ÷ SUM(weights).",
    "urdu": "Har cheez ka wazan (weight) alag ho to SUMPRODUCT ÷ SUM.",
    "syntax": "=SUMPRODUCT(weights, values) / SUM(weights)",
    "tasks": 3
   }
  ],
  "kb": 70
 }
];
