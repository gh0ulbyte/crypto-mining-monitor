namespace CoinBoxMining.Core.DTOs;

public class MiningDataDto
{
    public decimal TotalHashrate { get; set; }
    public int ActiveMiners { get; set; }
    public decimal TotalEarnings { get; set; }
    public decimal PoolHashrate { get; set; }
    public List<MinerDto> Miners { get; set; } = new();
    public List<PoolDto> Pools { get; set; } = new();
}

public class MinerDto
{
    public int Id { get; set; }
    public string Name { get; set; } = string.Empty;
    public string Model { get; set; } = string.Empty;
    public decimal Hashrate { get; set; }
    public decimal Temperature { get; set; }
    public string Status { get; set; } = string.Empty;
    public string Pool { get; set; } = string.Empty;
    public decimal Uptime { get; set; }
    public DateTime LastUpdate { get; set; }
}

public class PoolDto
{
    public int Id { get; set; }
    public string Name { get; set; } = string.Empty;
    public decimal Hashrate { get; set; }
    public int Workers { get; set; }
    public decimal Earnings { get; set; }
    public string WalletAddress { get; set; } = string.Empty;
    public bool IsActive { get; set; }
}

