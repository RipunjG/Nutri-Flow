from datetime import date


def age_from_birthday(birthday: date) -> float:
    today = date.today()
    years = today.year - birthday.year
    if (today.month, today.day) < (birthday.month, birthday.day):
        years -= 1
    return float(years)
