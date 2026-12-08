namespace Maknot.Tests;

public sealed class SolutionSmokeTests
{
    [Fact]
    public void Domain_assembly_loads()
    {
        var assembly = System.Reflection.Assembly.Load("Maknot.Domain");
        Assert.Equal("Maknot.Domain", assembly.GetName().Name);
    }
}