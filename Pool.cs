using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace CoinBoxMining.Core.Entities;

public class Pool
{
    public int Id { get; set; }
    
    [Required]
    [MaxLength(100)]
    public string Name { get; set; } = string.Empty;
    
    [MaxLength(200)]
    public string Url { get; set; } = string.Empty;
    
    [MaxLength(200)]
    public string WalletAddress { get; set; } = string.Empty;
    
    public decimal Hashrate { get; set; } // TH/s
    
    public int Workers { get; set; }
    
    public decimal Earnings { get; set; } // BTC
    
    public int? UserId { get; set; } // Cliente propietario
    
    public bool IsActive { get; set; } = true;
    
    public DateTime LastUpdate { get; set; } = DateTime.UtcNow;
    
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
    
    // Relaciones
    [ForeignKey(nameof(UserId))]
    public virtual User? User { get; set; }
    
    public virtual ICollection<Miner> Miners { get; set; } = new List<Miner>();
}

