using System.Text.Json;
using System.Text.Json.Serialization;
using backend.Models;

namespace backend.Converters;

public class ComplaintStatusConverter : JsonConverter<ComplaintStatus>
{
    public override ComplaintStatus Read(ref Utf8JsonReader reader, Type typeToConvert, JsonSerializerOptions options)
    {
        var value = reader.GetString();
        return value?.ToLower() switch
        {
            "open" => ComplaintStatus.Open,
            "in-progress" or "inprogress" => ComplaintStatus.InProgress,
            "resolved" => ComplaintStatus.Resolved,
            _ => ComplaintStatus.Open
        };
    }

    public override void Write(Utf8JsonWriter writer, ComplaintStatus value, JsonSerializerOptions options)
    {
        var stringValue = value switch
        {
            ComplaintStatus.Open => "open",
            ComplaintStatus.InProgress => "in-progress",
            ComplaintStatus.Resolved => "resolved",
            _ => "open"
        };
        writer.WriteStringValue(stringValue);
    }
}

public class ComplaintPriorityConverter : JsonConverter<ComplaintPriority>
{
    public override ComplaintPriority Read(ref Utf8JsonReader reader, Type typeToConvert, JsonSerializerOptions options)
    {
        var value = reader.GetString();
        return value?.ToLower() switch
        {
            "low" => ComplaintPriority.Low,
            "medium" => ComplaintPriority.Medium,
            "high" => ComplaintPriority.High,
            _ => ComplaintPriority.Medium
        };
    }

    public override void Write(Utf8JsonWriter writer, ComplaintPriority value, JsonSerializerOptions options)
    {
        var stringValue = value switch
        {
            ComplaintPriority.Low => "low",
            ComplaintPriority.Medium => "medium",
            ComplaintPriority.High => "high",
            _ => "medium"
        };
        writer.WriteStringValue(stringValue);
    }
}

public class ComplaintCategoryConverter : JsonConverter<ComplaintCategory>
{
    public override ComplaintCategory Read(ref Utf8JsonReader reader, Type typeToConvert, JsonSerializerOptions options)
    {
        var value = reader.GetString();
        return value switch
        {
            "IT Infrastructure" or "ITInfrastructure" => ComplaintCategory.ITInfrastructure,
            "Facilities" => ComplaintCategory.Facilities,
            "Academic" => ComplaintCategory.Academic,
            "Hostel" => ComplaintCategory.Hostel,
            "Security" => ComplaintCategory.Security,
            "Other" => ComplaintCategory.Other,
            _ => ComplaintCategory.Other
        };
    }

    public override void Write(Utf8JsonWriter writer, ComplaintCategory value, JsonSerializerOptions options)
    {
        var stringValue = value switch
        {
            ComplaintCategory.ITInfrastructure => "IT Infrastructure",
            ComplaintCategory.Facilities => "Facilities",
            ComplaintCategory.Academic => "Academic",
            ComplaintCategory.Hostel => "Hostel",
            ComplaintCategory.Security => "Security",
            ComplaintCategory.Other => "Other",
            _ => "Other"
        };
        writer.WriteStringValue(stringValue);
    }
}

public class CommentRoleConverter : JsonConverter<CommentRole>
{
    public override CommentRole Read(ref Utf8JsonReader reader, Type typeToConvert, JsonSerializerOptions options)
    {
        var value = reader.GetString();
        return value?.ToLower() switch
        {
            "user" => CommentRole.User,
            "admin" => CommentRole.Admin,
            "system" => CommentRole.System,
            _ => CommentRole.User
        };
    }

    public override void Write(Utf8JsonWriter writer, CommentRole value, JsonSerializerOptions options)
    {
        var stringValue = value switch
        {
            CommentRole.User => "user",
            CommentRole.Admin => "admin",
            CommentRole.System => "system",
            _ => "user"
        };
        writer.WriteStringValue(stringValue);
    }
}

public class UserRoleConverter : JsonConverter<UserRole>
{
    public override UserRole Read(ref Utf8JsonReader reader, Type typeToConvert, JsonSerializerOptions options)
    {
        var value = reader.GetString();
        return value?.ToLower() switch
        {
            "admin" => UserRole.Admin,
            "user" => UserRole.User,
            _ => UserRole.User
        };
    }

    public override void Write(Utf8JsonWriter writer, UserRole value, JsonSerializerOptions options)
    {
        var stringValue = value switch
        {
            UserRole.Admin => "admin",
            UserRole.User => "user",
            _ => "user"
        };
        writer.WriteStringValue(stringValue);
    }
}
