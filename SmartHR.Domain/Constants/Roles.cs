namespace SmartHR.Domain.Constants;

public static class Roles
{
    public const string Admin = nameof(Admin);
    public const string HRManager = nameof(HRManager);
    public const string Employee = nameof(Employee);

    public const string AdminOrHr = $"{Admin},{HRManager}";
    public const string All = $"{Admin},{HRManager},{Employee}";
}
