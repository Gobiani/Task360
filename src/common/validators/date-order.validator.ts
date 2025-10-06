import {
  registerDecorator,
  ValidationOptions,
  ValidationArguments,
} from 'class-validator';

/**
 * Custom validator to ensure checkOut date is after checkIn date
 */
export function IsAfterCheckIn(validationOptions?: ValidationOptions) {
  return function (object: Object, propertyName: string) {
    registerDecorator({
      name: 'isAfterCheckIn',
      target: object.constructor,
      propertyName: propertyName,
      options: validationOptions,
      validator: {
        validate(value: any, args: ValidationArguments) {
          const checkIn = (args.object as any).checkIn;
          const checkOut = value;

          if (!checkIn || !checkOut) {
            return true; // Let other validators handle required fields
          }

          const checkInDate = new Date(checkIn);
          const checkOutDate = new Date(checkOut);

          // Check if dates are valid
          if (isNaN(checkInDate.getTime()) || isNaN(checkOutDate.getTime())) {
            return true; // Let format validators handle this
          }

          // Check that checkOut is after checkIn
          return checkOutDate > checkInDate;
        },
        defaultMessage(args: ValidationArguments) {
          return 'checkOut date must be after checkIn date';
        },
      },
    });
  };
}
