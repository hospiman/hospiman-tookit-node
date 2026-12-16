export class DateServiceBase {
  //
  getStartOfTheDay(date: string | Date) {
    return new Date(this.getStartOfTheDay_Iso(date));
  }

  getStartOfTheDay_Iso(date: string | Date) {
    if (typeof date === "string" && this.isValidFormat_YYYY_MM_DD(date)) {
      return `${date}T00:00:00.000Z`;
    }
    const dt = new Date(date);
    const datePart = this.format_YYYY_MM_DD(dt);
    return `${datePart}T00:00:00.000Z`;
  }

  getStartAndEndTheDayTurple_Iso({ fromDate, toDate }: { fromDate: string | Date; toDate: string | Date }) {
    const [fromDate01, toDate01] = [fromDate, toDate].sort();
    const date01 = this.getStartOfTheDay_Iso(fromDate01);
    const date02 = this.getEndOfTheDay_Iso(toDate01);
    return [date01, date02] as [string, string];
  }

  orderBetweenDateStamps(dateStamps: [string, string]): [string, string] {
    const [from, to] = dateStamps.sort();
    return [from, this.getEndOfTheDay_Iso(to)];
  }

  orderToIsoDates(dateStamps: [string, string]): [string, string] {
    const [from, to] = dateStamps.sort();
    return [this.getStartOfTheDay_Iso(from), this.getEndOfTheDay_Iso(to)];
  }

  order_YYYY_MM_DD(dateStamps: [string, string]): [string, string] {
    const [from, to] = dateStamps.sort();
    return [from, to];
  }

  getMinMaxFromDateStamps(dateStamps: string[]): [string, string] {
    const sorted = dateStamps.sort();
    return [sorted[0], sorted.slice(-1)[0]];
  }

  getEndOfTheDay(date: string | Date) {
    return new Date(this.getEndOfTheDay_Iso(date));
  }

  getEndOfTheDay_Iso(date: string | Date) {
    if (typeof date === "string") {
      if (this.isValidFormat_YYYY_MM_DD(date)) {
        return `${date}T23:59:59.000Z`;
      }

      if (this.isIsoFullDateFormat(date)) {
        const date01 = date.split("T")[0];
        return `${date01}T23:59:59.000Z`;
      }
    }

    const dt = new Date(date);
    const datePart = this.format_YYYY_MM_DD(dt);
    return `${datePart}T23:59:59.000Z`;
  }

  isValidFormat_YYYY_MM_DD(date: string) {
    if (!(date && typeof date === "string")) {
      return false;
    }
    if (date.length !== 10) {
      return false;
    }
    const regEx = /^\d{4}-\d{2}-\d{2}$/;

    if (!regEx.test(date)) {
      // Invalid format
      return false;
    }

    const dateParts = date.split("-");
    if (dateParts?.length !== 3) {
      return false;
    }
    const [yyyy, mm, dd] = dateParts.map((dt) => parseInt(dt));

    if (!(mm >= 1 && mm <= 12)) {
      return false;
    }
    // Create list of days of a month [assume there is no leap year by default]
    const listOfDays = [31, 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];

    const isNonLeapYearMonth = mm === 1 || mm > 2;

    if (isNonLeapYearMonth) {
      if (dd > listOfDays[mm - 1]) {
        return false;
      }
    } else {
      let lyear = false;
      if ((!(yyyy % 4) && yyyy % 100) || !(yyyy % 400)) {
        lyear = true;
      }
      if (lyear === false && dd >= 29) {
        return false;
      }
      if (lyear === true && dd > 29) {
        return false;
      }
    }
    const d = new Date(date);
    const dNum = d.getTime();
    if (!dNum && dNum !== 0) {
      // NaN value, Invalid date
      return false;
    }
    const check1 = d.toISOString().slice(0, 10) === date;
    const check2 = d.toISOString().split("T")[0] === date;
    return check1 && check2;
  }

  /**
   * Get Months name (January - December)
   */
  getMonthsNameArray() {
    const monthNames = [
      "January",
      "February",
      "March",
      "April",
      "May",
      "June",
      "July",
      "August",
      "September",
      "October",
      "November",
      "December",
    ];
    return monthNames;
  }

  /** {year,month,day,hours,minutes,seconds,milliseconds} padded */
  getTimeStampVariables(date: Date | string) {
    const now01 = new Date(date);
    return {
      milliseconds: this.padStart({ value: now01.getMilliseconds(), maxLength: 4, fillingValue: 0 }),
      seconds: this.padStart({ value: now01.getSeconds(), maxLength: 2, fillingValue: 0 }),
      minutes: this.padStart({ value: now01.getMinutes(), maxLength: 2, fillingValue: 0 }),
      hours: this.padStart({ value: now01.getHours(), maxLength: 2, fillingValue: 0 }),
      day: this.padStart({ value: now01.getDate(), maxLength: 2, fillingValue: 0 }),
      month: this.padStart({ value: now01.getMonth() + 1, maxLength: 2, fillingValue: 0 }),
      year: `${now01.getFullYear()}`,
    };
  }

  getEndOfLastWeek() {
    const today = new Date();
    const currentDayOfWeek = today.getDay(); // 0 (Sunday) to 6 (Saturday)
    const daysToSubtract = currentDayOfWeek + 1; // Add 1 to ensure we go back to the previous week
    const endOfLastWeek = new Date(today.getTime() - daysToSubtract * 24 * 60 * 60 * 1000); // Subtract the number of days to get the end of last week

    // Set the time to 23:59:59
    endOfLastWeek.setHours(23, 59, 59, 999);

    return endOfLastWeek;
  }

  getStartOfLastWeek() {
    const today = new Date();
    const currentDayOfWeek = today.getDay(); // 0 (Sunday) to 6 (Saturday)
    const daysToSubtract = currentDayOfWeek + 7; // Add 7 to ensure we go back to the previous week
    const startOfLastWeek = new Date(today.getTime() - daysToSubtract * 24 * 60 * 60 * 1000); // Subtract the number of days to get the start of last week

    // Set the time to 00:00:00
    startOfLastWeek.setHours(0, 0, 0, 0);

    return startOfLastWeek;
  }

  getFirstDayOfTheMonth(date: Date | string) {
    const date01 = new Date(date);

    // Set the day to 1 to get the first day of the current month
    date01.setDate(1);

    // Format the resulting date if needed
    return date01;
  }

  getLastDayOfTheMonth(date: Date | string) {
    const date01 = new Date(date);
    const lastDayOfMonth = new Date(date01.getFullYear(), date01.getMonth() + 1, 0);
    return lastDayOfMonth;
  }

  /**
   * Get Months name (January - December)
   */
  getMonthName(): string[] {
    return this.getMonthsNameArray();
  }

  /**
   * Get Month name (January [0] - December [11])
   */
  getMonthNameByIndex(index: number): string {
    return this.getMonthName()[index];
  }

  /**
   * Get Month name (January [1] - December [12])
   */
  getMonthNameByCount(count: number): string {
    return this.getMonthName()?.[count - 1] || "";
  }

  /**
   * Get Months month name short (Jan - Dec)
   */
  getMonthNameShort() {
    return this.getMonthName().map((item) => item.slice(0, 3));
  }

  /**
   * Get Month name by Index (Jan [0] - Dec [11])
   */
  getMonthNameShortByIndex(index: number): string {
    return this.getMonthNameShort()[index];
  }

  /**
   * Array of Week names (Sunday - Saturday)
   */
  getWeekNames() {
    return [
      //
      "Sunday",
      "Monday",
      "Tuesday",
      "Wednesday",
      "Thursday",
      "Friday",
      "Saturday",
    ];
  }

  /**
   * Array of short Week names  (Mon - Sun)
   */
  getWeekNamesShort() {
    return this.getWeekNames().map((item) => item.slice(0, 3));
  }

  getWeekdayNameByDate_YYYY_MM_DD(dateString: string) {
    const days = [
      //
      "Sunday",
      "Monday",
      "Tuesday",
      "Wednesday",
      "Thursday",
      "Friday",
      "Saturday",
    ];
    const date = new Date(dateString);
    return days[date.getDay()];
  }

  getWeekdayShortNameByDate_YYYY_MM_DD(dateString: string) {
    const date = this.getWeekdayNameByDate_YYYY_MM_DD(dateString);
    return date.slice(0, 3);
  }

  isDate(date: string | Date) {
    try {
      if (!date) {
        return false;
      }
      const date01 = new Date(date);
      const check0 = typeof date01.getDate !== "undefined";
      const check1 = !isNaN(Date.parse(date01.toISOString()));
      const check2 = date01 instanceof Date && !isNaN(date01.valueOf());
      const check3 = date01.getFullYear();
      if (check3) {
        //
      }
      const check4 = !isNaN(date01.getDate());
      const check5 = !isNaN(date01.getTime());
      return check0 && check1 && check2 && check4 && check5;
    } catch (err) {
      return false;
    }
  }

  addYears({ date, years }: { date: string | Date; years: number }) {
    const date01 = new Date(date);
    date01.setFullYear(date01.getFullYear() + years);
    return date01;
  }

  addMonths({ date, months }: { date: string | Date; months: number }) {
    const date01 = new Date(date);
    date01.setMonth(date01.getMonth() + months);
    return date01;
  }

  addDays({ date, days }: { date: string | Date; days: number }) {
    const date01 = new Date(date);
    date01.setDate(date01.getDate() + days);
    return date01;
  }

  addHours({ date, hours }: { date: string | Date; hours: number }) {
    const date01 = new Date(date);
    date01.setHours(date01.getHours() + hours);
    return date01;
  }

  addMinutes({ date, minutes }: { date: string | Date; minutes: number }) {
    const date01 = new Date(date);
    date01.setMinutes(date01.getMinutes() + minutes);
    return date01;
  }

  addSeconds({ date, seconds }: { date: string | Date; seconds: number }) {
    const date01 = new Date(date);
    date01.setSeconds(date01.getSeconds() + seconds);
    return date01;
  }

  addMilliseconds({ date, milliseconds }: { date: string | Date; milliseconds: number }) {
    const date01 = new Date(date);
    const ms = date01.getMilliseconds() + milliseconds;
    date01.setMilliseconds(ms);
    return date01;
  }

  convertDaysToMilliseconds(days: number) {
    const ms = /* ms */ 1000 * /* sec */ 60 * /* min */ 60 * /* hour */ 24 * /* day */ days;
    return ms;
  }

  getDateDiffDays({ date1, date2 }: { date1: string | Date; date2: string | Date }) {
    /* hours * minutes * seconds * milliseconds */
    const oneDay = 24 * 60 * 60 * 1000;
    const date1Val = new Date(this.getStartOfTheDay(date1)).getTime();
    const date2Val = new Date(this.getStartOfTheDay(date2)).getTime();
    const diff = Math.round(Math.abs(date2Val - date1Val)) / oneDay;
    return diff;
  }

  getDateDiffHours({ date1, date2 }: { date1: string | Date; date2: string | Date }) {
    /*  minutes * seconds * milliseconds */
    const oneHour = 60 * 60 * 1000;
    const date1Val = new Date(date1).getTime();
    const date2Val = new Date(date2).getTime();
    const diff = Math.floor(Math.abs(date2Val - date1Val)) / oneHour;
    return diff;
  }

  getWeeksBetweenTwoDates({ date1, date2 }: { date1: string | Date; date2: string | Date }) {
    if (this.isDate(date1) && this.isDate(date2)) {
      const ONE_WEEK = 1000 * 60 * 60 * 24 * 7;
      const date101 = new Date(date1).getTime();
      const date201 = new Date(date2).getTime();
      const diff = Math.abs(date101 - date201);
      return Math.floor(diff / ONE_WEEK);
    }
    return 0;
  }

  isDatesSameYearAndMonth({ date1, date2 }: { date1: string | Date; date2: string | Date }) {
    if (this.isDate(date1) && this.isDate(date2)) {
      const date01 = new Date(date1);
      const date02 = new Date(date2);
      return date01.getFullYear() === date02.getFullYear() && date01.getMonth() === date02.getMonth();
    }
    return false;
  }

  caculateAge(birthDate: string | Date) {
    if (this.isDate(birthDate)) {
      const today = new Date();
      const birthDateVal = new Date(birthDate);
      let age = today.getFullYear() - birthDateVal.getFullYear();
      const month01 = today.getMonth() - birthDateVal.getMonth();
      if (month01 < 0 || (month01 === 0 && today.getDate() < birthDateVal.getDate())) {
        age--;
      }
      return age;
    }
    return null;
  }

  calculateAgeInDays(birthDate: string): number {
    const birth = new Date(birthDate);
    const today = new Date();
    const diffInTime = today.getTime() - birth.getTime();
    return Math.floor(diffInTime / (1000 * 60 * 60 * 24));
  }

  private padStart({
    value,
    maxLength,
    fillingValue,
  }: {
    value: string | number;
    maxLength: number;
    fillingValue: string | number;
  }) {
    const val01 = `${value}`.padStart(maxLength, `${fillingValue}`.toString());
    return val01.toString().trim();
  }

  private getDateTimeStampFarm(date: string | Date) {
    const now01 = new Date(date);
    const monthNameShort = this.getMonthNameShortByIndex(now01.getMonth());
    const monthNameFull = this.getMonthNameByIndex(now01.getMonth());
    return {
      year: this.padStart({ value: now01.getFullYear(), maxLength: 2, fillingValue: 0 }),
      month: this.padStart({ value: now01.getMonth() + 1, maxLength: 2, fillingValue: 0 }),
      day: this.padStart({ value: now01.getDate(), maxLength: 2, fillingValue: 0 }),
      hour: this.padStart({ value: now01.getHours(), maxLength: 2, fillingValue: 0 }),
      minute: this.padStart({ value: now01.getMinutes(), maxLength: 2, fillingValue: 0 }),
      second: this.padStart({ value: now01.getSeconds(), maxLength: 2, fillingValue: 0 }),
      millisecond: this.padStart({ value: now01.getMilliseconds(), maxLength: 4, fillingValue: 0 }),
      monthNameFull,
      monthNameShort,
    };
  }

  /** YYYY-MM-DD */
  extractIsoDateTo_YYYY_MM_DD(date: string) {
    if (date && typeof date === "string") {
      if (this.isValidFormat_YYYY_MM_DD(date)) {
        return date;
      }
      const datePart = date.split("T")[0];
      if (datePart && this.isValidFormat_YYYY_MM_DD(datePart)) {
        return datePart;
      }
    }
    const d = this.getDateTimeStampFarm(date);
    return [d.year, d.month, d.day].join("-");
  }

  /** HH:MM */
  extractIsoTimeTo_HH_MM(date: string) {
    if (date && typeof date === "string") {
      if (this.isValidTimeFormat_HH_MM(date)) {
        return date;
      }
      const [hh, mm] = date.split("T")[1].split(":");
      const timePart = [hh, mm].join(":");
      if (timePart && this.isValidTimeFormat_HH_MM(timePart)) {
        return timePart;
      }
    }
    throw new Error("Invalid time extract");
  }

  isValidTimeFormat_HH_MM(hh_mm: string) {
    if (!(hh_mm && typeof hh_mm === "string")) {
      return false;
    }
    if (!/\d{2}:\d{2}/.test(hh_mm)) {
      return false;
    }

    if (hh_mm.split(":").length !== 2) {
      return false;
    }

    const [hh, mm] = hh_mm.split(":").map((f, _, arr) => {
      return Number(f);
    });

    if (!(hh >= 0 && hh <= 23 && mm >= 0 && mm <= 59)) {
      return false;
    }

    const joinedDate = `2021-01-01T${hh_mm}:00.000Z`;
    const d = new Date(joinedDate);
    const isValid = d?.toISOString() === joinedDate;
    if (isValid) {
      return true;
    }
    return false;
  }

  /** YYYY-MM-DD */
  format_YYYY_MM_DD(date: string | Date) {
    if (date && typeof date === "string") {
      if (this.isValidFormat_YYYY_MM_DD(date)) {
        return date;
      }
      const datePart = date.split("T")[0];
      if (datePart && this.isValidFormat_YYYY_MM_DD(datePart)) {
        return datePart;
      }
    }
    const d = this.getDateTimeStampFarm(date);
    return [d.year, d.month, d.day].join("-");
  }

  /**
   * Format Date (MM-DD)
   */
  format_MM_DD(date: string | Date) {
    const [_, mm, dd] = this.format_YYYY_MM_DD(date).split("-");
    return [mm, dd].join("-");
  }

  /**
   * Format Date (YYYY-MM)
   */
  format_YYYY_MM(date: string | Date) {
    const [yyyy, mm] = this.format_YYYY_MM_DD(date).split("-");
    return [yyyy, mm].join("-");
  }

  format_YYYY(date: string | Date) {
    const [yyyy] = this.format_YYYY_MM_DD(date).split("-");
    return yyyy;
  }

  /**
   * Format DateTime for friendly view (DD MMM YYYY)
   */
  format_DD_MMM_YYYY(date: string | Date) {
    const [yyyy, mm, dd] = this.format_YYYY_MM_DD(date).split("-");
    const mmm = this.getMonthNameShortByIndex(parseInt(mm) - 1);
    return [dd, `${mmm}`, yyyy].join(" ");
  }

  /**
   * Format Date for friendly view (DD MMMM YYYY)
   */
  format_DD_MMMM_YYYY(date: string | Date) {
    if (!this.isDate(date)) {
      return "";
    }
    const monthsArray = this.getMonthName();
    const [yyyy, mm, dd] = this.format_YYYY_MM_DD(date).split("-");
    const mmm = monthsArray[Number(mm) - 1];
    return [dd, `${mmm}`, yyyy].join(" ");
  }

  /**
   * Format DateTime for friendly view (HH:MM AM/PM)
   */
  formatTime_HH_MM_AM_PM(time: string | Date) {
    if (time && typeof time === "string") {
      if (this.isValidTimeFormat_HH_MM(time)) {
        const [hh, mm] = time.split(":").map((f) => parseInt(f));
        if (hh === 0) {
          return `12 AM`;
        }
        if (hh === 12) {
          return `${time} PM`;
        }
        if (hh < 12) {
          return `${time} AM`;
        }
        if (hh > 12) {
          const hhx = hh - 12;
          const time01 = [hhx, mm].map((f) => f.toString().padStart(2, "0")).join(":");
          return `${time01} PM`;
        }
        return time;
      }
    }
    const newDate = new Date(time);
    /** hh:mm:ss am/pm */
    const time01 = newDate.toLocaleTimeString("en-US");
    const hhmm = time01.split(":").slice(0, 2).join(":");
    const ampm = time01.split(" ")[1];
    return `${hhmm} ${ampm}`;
  }

  getDatesArray_YYYY_MM_DD({
    fromDate,
    toDate,
    excludeFutureDate,
  }: {
    fromDate: string;
    toDate: string;
    excludeFutureDate?: boolean;
  }) {
    const isDateFrom = this.isDate(fromDate);
    const isDateTo = this.isDate(toDate);
    if (!(isDateFrom && isDateTo)) {
      throw new Error("Invalid date");
    }
    const days = this.getDateDiffDays({ date1: fromDate, date2: toDate });
    if (!(days >= 0)) {
      throw new Error("Invalid day range");
    }
    const days01 = days + 1;
    const datesArray = Array(days01)
      .fill(0)
      .map((_, index) => index)
      .map((add) => this.addDays({ date: fromDate, days: add }))
      .map((date) => this.format_YYYY_MM_DD(date));

    const dateAll = Array.from(new Set(datesArray));

    if (excludeFutureDate) {
      const today = this.new_YYYY_MM_DD();
      return dateAll.filter((date01) => date01 <= today);
    }
    return dateAll.sort();
  }

  getYearsArray_YYYY({ fromYear, toYear }: { fromYear: number; toYear: number }) {
    const diff = toYear - fromYear + 1;
    const datesArray = Array(diff)
      .fill(0)
      .map((_, index) => fromYear + index);
    return Array.from(new Set(datesArray));
  }

  toEpochTime(date: string | Date) {
    /* https://www.epochconverter.com/ */
    return Math.floor(new Date(date).getTime() / 1000.0);
  }

  fromEpochTime(epoch: number) {
    /* https://www.epochconverter.com/ */
    return new Date(epoch * 1000);
  }

  getWeekOfTheYear(date: string | Date) {
    const day = new Date(date);
    const MILLISECONDS_IN_WEEK = 604800000;
    const firstDayOfWeek = 0; // monday as the first day (0 = sunday)
    const startOfYear = new Date(day.getFullYear(), 0, 1);
    startOfYear.setDate(startOfYear.getDate() + (firstDayOfWeek - (startOfYear.getDay() % 7)));
    const dayWeek = Math.round((day.getTime() - startOfYear.getTime()) / MILLISECONDS_IN_WEEK) + 1;
    return dayWeek;
  }

  isIsoFullDateFormat(str: string) {
    if (!(str && typeof str === "string")) {
      return false;
    }
    if (!/\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}.\d{3}Z/.test(str)) {
      return false;
    }
    const d = new Date(str);
    return d?.toISOString() === str;
  }

  new_YYYY_MM_DD() {
    const tmData = new Date();
    const year = tmData.getFullYear();
    const month = (tmData.getMonth() + 1).toString().padStart(2, "0");
    const day = tmData.getDate().toString().padStart(2, "0");
    return [year, month, day].join("-");
  }

  new_ISOStringDate() {
    return new Date().toISOString();
  }

  getBusinessDatesCount({ startDate, endDate }: { startDate: string | Date; endDate: Date | string }) {
    let count = 0;
    const curDate = new Date(startDate);
    const endDay01 = new Date(endDate);
    while (curDate <= endDay01) {
      const dayOfWeek = curDate.getDay();
      if (dayOfWeek !== 0 && dayOfWeek !== 6) count++;
      curDate.setDate(curDate.getDate() + 1);
    }

    return count;
  }

  getRandomDate({ from, to }: { from: string | Date; to: string | Date }) {
    const from01 = new Date(from).getTime();
    const to01 = new Date(to).getTime();
    return new Date(from01 + Math.random() * (to01 - from01));
  }

  getLastDayOfNextMonth() {
    // Get current date
    const currentDate = new Date();

    // Increment month by 2 to get the next month
    currentDate.setMonth(currentDate.getMonth() + 2);

    // Set the day to 0, which gives the last day of the previous month
    currentDate.setDate(0);

    // Format the resulting date to display only the day
    return currentDate;
  }

  getFirstDayOfNextMonth() {
    const currentDate = new Date();

    // Increment month by 1 to get the next month
    currentDate.setMonth(currentDate.getMonth() + 1);

    // Set the day to 1 to get the first day of the next month
    currentDate.setDate(1);

    // Format the resulting date if needed
    return currentDate;
  }

  getStartOfNextWeek() {
    const currentDate = new Date();

    // Get the current day of the week (0-6, where 0 is Sunday)
    const currentDay = currentDate.getDay();

    // Calculate the number of days remaining until the start of the next week (assuming Monday as the start of the week)
    const daysUntilNextWeek = 8 - currentDay;

    // Create a new Date object representing the start of the next week
    const nextWeekStartDate = new Date(currentDate.getTime() + daysUntilNextWeek * 24 * 60 * 60 * 1000);

    // Adjust the time to 00:00:00
    nextWeekStartDate.setHours(0, 0, 0, 0);

    return nextWeekStartDate;
  }

  getEndOfNextWeek() {
    // Get the current date
    const currentDate = new Date();

    // Calculate the start of next week by adding the remaining days until next Monday
    const startOfNextWeek = new Date(
      currentDate.getFullYear(),
      currentDate.getMonth(),
      currentDate.getDate() + (8 - currentDate.getDay()),
    );

    // Calculate the end of next week by adding 6 days to the start of next week
    const endOfNextWeek = new Date(startOfNextWeek.getFullYear(), startOfNextWeek.getMonth(), startOfNextWeek.getDate() + 6);
    return endOfNextWeek;
  }

  getStartOfThisWeek() {
    const currentDate = new Date();

    // Calculate the start of the week (Sunday)
    const startOfWeek = new Date(currentDate);
    startOfWeek.setDate(currentDate.getDate() - currentDate.getDay());

    /*
    Adjust the start of the week to Monday if needed
    if (startOfWeek.getDay() === 0) {
      startOfWeek.setDate(startOfWeek.getDate() - 6);
    } else {
      startOfWeek.setDate(startOfWeek.getDate() - (startOfWeek.getDay() - 1));
    }*/

    return startOfWeek;
  }

  getEndOfThisWeek() {
    const currentDate = new Date();

    // Get the current day of the week (0 = Sunday, 1 = Monday, ..., 6 = Saturday)
    const currentDayOfWeek = currentDate.getDay();

    // Calculate the number of days until the end of the week (Saturday)
    const daysUntilEndOfWeek = 6 - currentDayOfWeek;

    // Set the date to the end of the week
    const endOfWeek = new Date(currentDate);
    endOfWeek.setDate(currentDate.getDate() + daysUntilEndOfWeek);

    return endOfWeek;
  }

  calculateGestationalAge(lmp: string) {
    const lmpDate = new Date(lmp);
    //
    const now = new Date();
    const diffMs = now.getTime() - lmpDate.getTime();
    const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));
    //
    const weeks = Math.floor(diffDays / 7);
    const days = diffDays % 7;
    //
    return {
      gestationalWeeks: weeks,
      gestationalDays: days,
    };
  }
}
